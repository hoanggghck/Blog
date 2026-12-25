import { ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';

import { LoginDto } from './dto/login.dto';
import { User } from 'src/modules/user/entities/user.entity';
import { generateTokens, verifyToken } from 'src/utils/token.util';
import { Token } from 'src/modules/token/entities/token.entity';
import { RefreshTokenMismatchException } from 'src/common/exceptions/refresh-token.exception';
import { rejectDuplicate } from 'src/common/exceptions/db-conflict';
import { Role } from 'src/modules/role/entities/role.entity';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

/** How many used refresh tokens are remembered to detect a stolen one. */
const MAX_USED_TOKENS = 5;

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,

        @InjectRepository(Token)
        private readonly tokenRepo: Repository<Token>,

        @InjectRepository(Role)

        private readonly httpService: HttpService,

        private readonly jwtService: JwtService,
    ) {}

    private isLocked(user: User) {
        return !user.isActive || user.status !== 1;
    }

    async register(dto: RegisterDto) {
        const existingUser = await this.userRepo.findOne({ where: { email: dto.email } });

        if (existingUser) throw new ConflictException('Email đã tồn tại');
        const passwordHash = await bcrypt.hash(dto.password, 10);
        
        const user = this.userRepo.create({
            name: dto.username,
            email: dto.email,
            passwordHash,
            role: { id: 2 } as Role,
        });

        await rejectDuplicate(this.userRepo.save(user), 'Email đã tồn tại');

        const { accessToken, refreshToken, refreshTokenHash, refreshTokenExpiresAt } = await generateTokens(user, this.jwtService);

        await this.tokenRepo.save({
          userId: user.id,
          refreshTokenHash,
          refreshTokenExpiresAt,
        });

        return {
          accessToken,
          refreshToken
        }
    }

    async login(dto: LoginDto) {
        
        const user = await this.userRepo.findOne({ where: { name: dto.username } });
        if (!user) throw new ForbiddenException('Tên đăng nhập hoặc mật khẩu không hợp lệ');

        if (!user.passwordHash) {
            throw new UnauthorizedException('Yêu cầu có mật khẩu');
        }

        const isValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isValid) throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không hợp lệ');
        // Checked after the password, so a stranger cannot find out which accounts are locked.
        if (this.isLocked(user)) throw new ForbiddenException('Tài khoản đã bị khóa');

        await this.tokenRepo.delete({ userId: user.id });

        const { accessToken, refreshToken, refreshTokenHash, refreshTokenExpiresAt } = await generateTokens(user, this.jwtService);

        await this.tokenRepo.save({
          userId: user.id,
          refreshTokenHash,
          refreshTokenExpiresAt,
        });

        return {
          accessToken,
          refreshToken,
        };
    }

    async refreshTokens(refreshToken: string) {
        // The user comes only from the verified refresh token, never from another header.
        const { sub: userId, tokenSecret } = verifyToken(this.jwtService, refreshToken, 'refresh');

        const session = await this.tokenRepo.findOne({ where: { userId } });
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!session || !user || this.isLocked(user)) throw new UnauthorizedException('Token không hợp lệ');

        const isCurrent = await bcrypt.compare(tokenSecret, session.refreshTokenHash);
        if (!isCurrent) {
            // A used token that comes back may have been stolen, so the session ends.
            for (const usedTokenHash of session.usedTokens ?? []) {
                if (await bcrypt.compare(tokenSecret, usedTokenHash)) {
                    await this.tokenRepo.delete({ userId });
                    throw new RefreshTokenMismatchException();
                }
            }
            throw new UnauthorizedException('Token không hợp lệ');
        }

        const { accessToken: newAT, refreshToken: newRT, refreshTokenHash } = await generateTokens(user, this.jwtService, session.refreshTokenExpiresAt);
        await this.tokenRepo.update(
            { userId },
            {
                refreshTokenHash,
                usedTokens: [...(session.usedTokens ?? []), session.refreshTokenHash].slice(-MAX_USED_TOKENS),
            }
        );
        return { accessToken: newAT, refreshToken: newRT };
    }

    async logout(userId: number) {
        await this.tokenRepo.delete({ userId });
        return true;
    }

    async googleLoginWithAccessToken(accessToken: string) {
        try {
            const { data } = await lastValueFrom(
                this.httpService.get('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${accessToken}` },
                })
            );

            let user = await this.userRepo.findOne({ where: { email: data.email } });
            if (!user) {
                user = this.userRepo.create({
                    email: data.email,
                    name: data.name,
                    avatarUrl: data.picture,
                    passwordHash: null,
                });
                await this.userRepo.save(user);
            }

            await this.tokenRepo.delete({ userId: user.id });
            const { accessToken: at, refreshToken, refreshTokenHash, refreshTokenExpiresAt } = await generateTokens(user, this.jwtService);

            await this.tokenRepo.save({
                userId: user.id,
                refreshTokenHash,
                refreshTokenExpiresAt,
            });

            return { accessToken: at, refreshToken };
        } catch (err) {
            throw new UnauthorizedException('Google access token không hợp lệ hoặc đã hết hạn');
        }
    }

    async getInfo(id: number) {
        const user = await this.userRepo.findOne({
            where: { id: id },
            select: {
                id: true,
                name: true,
                avatarUrl: true,
                email: true
            }
        });
        if (!user) throw new NotFoundException('Không tìm thấy người dùng');
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            avatarUrl: user.avatarUrl,
            role: user.role,
        };
    }
}
