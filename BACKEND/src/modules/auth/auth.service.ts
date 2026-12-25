import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { JwtService } from '@nestjs/jwt';

import { LoginDto } from './dto/login.dto';
import { SessionService } from './session.service';
import { GoogleTokenService } from './google-token.service';
import type { User } from 'src/modules/user/entities/user.entity';
import { UserService } from 'src/modules/user/user.service';
import { signAccessToken } from 'src/utils/token.util';
import { ThrottleService } from 'src/common/throttle/throttle.service';

/** Of a password that nobody knows. */
const unknownHash = bcrypt.hash(randomUUID(), 10);

@Injectable()
export class AuthService {
    constructor(
        private readonly users: UserService,

        private readonly sessions: SessionService,

        private readonly google: GoogleTokenService,

        private readonly jwtService: JwtService,

        private readonly throttle: ThrottleService,
    ) {}

    private isLocked(user: User) {
        return !user.isActive || user.status !== 1;
    }

    /** For the browser that sent the request. The user's other browsers stay signed in. */
    private async startSession(userId: number) {
        return { ...(await this.sessions.start(userId)), accessToken: signAccessToken(this.jwtService, userId) };
    }

    async register(dto: RegisterDto) {
        if (await this.users.findByEmail(dto.email)) throw new ConflictException('Email đã tồn tại');

        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = await this.users.save({ name: dto.username, email: dto.email, passwordHash });

        return this.startSession(user.id);
    }

    async login({ email, password }: LoginDto) {
        // From any address, because a guesser can use many. It also stops the owner, but only at this form.
        await this.throttle.count(`password:${email}`, 10, 15);

        const user = await this.users.findByEmail(email);
        // Always compared, so that neither the answer nor its time tells which emails have an account.
        const isValid = await bcrypt.compare(password, user?.passwordHash ?? (await unknownHash));
        if (!user || !isValid) throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
        await this.throttle.forget(`password:${email}`);

        // Checked after the password, so a stranger cannot find out which accounts are locked.
        if (this.isLocked(user)) throw new ForbiddenException('Tài khoản đã bị khóa');

        return this.startSession(user.id);
    }

    /** Returns null when the session is over. */
    async refreshTokens(refreshToken?: string) {
        const session = await this.sessions.renew(refreshToken);
        if (!session || this.isLocked(session.user)) return null;
        const { user, ...tokens } = session;
        return { ...tokens, accessToken: signAccessToken(this.jwtService, user.id) };
    }

    async logout(refreshToken?: string) {
        await this.sessions.end(refreshToken);
    }

    async googleLogin(idToken: string) {
        const account = await this.google.verify(idToken);
        // By the id, because the email of a Google account can change.
        const user = (await this.users.findByGoogleId(account.googleId)) ?? (await this.addGoogle(account));
        if (this.isLocked(user)) throw new ForbiddenException('Tài khoản đã bị khóa');

        return this.startSession(user.id);
    }

    /** The first login with this Google account. */
    private async addGoogle({ googleId, ...profile }: Awaited<ReturnType<GoogleTokenService['verify']>>) {
        const existing = await this.users.findByEmail(profile.email);
        // Nobody has checked that the email belongs to whoever chose the password. If it is a stranger, the owner of the
        // email would share an account with them.
        if (existing?.passwordHash) {
            throw new ConflictException('Email này đã đăng ký bằng mật khẩu, vui lòng đăng nhập bằng mật khẩu');
        }
        if (existing?.googleId) throw new ConflictException('Email đã tồn tại');

        // Users of the old Google login have neither an id of Google nor a role.
        return this.users.save({ ...(existing ?? profile), googleId });
    }

    getInfo(id: number) {
        return this.users.findOne(id);
    }
}
