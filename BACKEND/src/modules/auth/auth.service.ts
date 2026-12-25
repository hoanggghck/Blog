import { ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';

import { LoginDto } from './dto/login.dto';
import { SessionService } from './session.service';
import { User } from 'src/modules/user/entities/user.entity';
import { signAccessToken } from 'src/utils/token.util';
import { rejectDuplicate } from 'src/common/exceptions/db-conflict';
import { Role } from 'src/modules/role/entities/role.entity';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,

        @InjectRepository(Role)

        private readonly httpService: HttpService,

        private readonly sessions: SessionService,

        private readonly jwtService: JwtService,
    ) {}

    private isLocked(user: User) {
        return !user.isActive || user.status !== 1;
    }

    /** For the browser that sent the request. The user's other browsers stay signed in. */
    private async startSession(userId: number) {
        const { refreshToken } = await this.sessions.start(userId);
        return { accessToken: signAccessToken(this.jwtService, userId), refreshToken };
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

        return this.startSession(user.id);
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

        return this.startSession(user.id);
    }

    async refreshTokens(refreshToken: string) {
        const session = await this.sessions.renew(refreshToken);
        if (!session || this.isLocked(session.user)) {
            throw new UnauthorizedException('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
        }
        return { accessToken: signAccessToken(this.jwtService, session.user.id), refreshToken: session.refreshToken };
    }

    async logout(userId: number) {
        await this.sessions.endAll(userId);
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

            return await this.startSession(user.id);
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
