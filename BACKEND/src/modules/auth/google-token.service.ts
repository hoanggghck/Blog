import { Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { normalizeEmail } from 'src/common/validation/email';
import { Env, envConfig } from 'src/config/env';

const CERTIFICATES_URL = 'https://www.googleapis.com/oauth2/v1/certs';

type Claims = { sub?: string; email?: string; email_verified?: boolean; name?: string; picture?: string };

/** Checks what https://developers.google.com/identity/gsi/web/guides/verify-google-id-token asks for. */
@Injectable()
export class GoogleTokenService {
    private certificates = new Map<string, string>();
    private certificatesExpireAt = 0;

    constructor(
        @Inject(envConfig.KEY) private readonly env: Env,
        private readonly jwtService: JwtService,
    ) {}

    /** Returns the Google account. Throws unless Google made this token, for this site, and has checked the email. */
    async verify(idToken: string) {
        if (!this.env.GOOGLE_CLIENT_ID) throw new NotFoundException('Đăng nhập Google chưa được bật');

        const { sub, email, email_verified, name, picture } = await this.readClaims(idToken, this.env.GOOGLE_CLIENT_ID);
        if (!sub) throw new UnauthorizedException('Không xác minh được tài khoản Google, vui lòng thử lại');
        if (!email || email_verified !== true) throw new UnauthorizedException('Google chưa xác minh email này');
        return {
            googleId: sub,
            email: normalizeEmail(email),
            name: name || email.split('@')[0],
            avatarUrl: picture ?? null,
        };
    }

    private async readClaims(idToken: string, audience: string): Promise<Claims> {
        const certificates = await this.getCertificates();
        try {
            // Reads the name of the key only. The rest counts after its signature was verified with that key.
            const { kid } = this.jwtService.decode(idToken, { complete: true }).header;
            const secret = certificates.get(kid);
            // Without this check, JwtService would take the secret of our own tokens.
            if (!secret) throw new Error('Unknown key');
            return this.jwtService.verify<Claims>(idToken, {
                secret,
                algorithms: ['RS256'],
                audience,
                issuer: ['https://accounts.google.com', 'accounts.google.com'],
            });
        } catch {
            throw new UnauthorizedException('Không xác minh được tài khoản Google, vui lòng thử lại');
        }
    }

    /** By the name of the key. Google changes them regularly, and says in the answer how long they are good. */
    private async getCertificates() {
        if (Date.now() >= this.certificatesExpireAt) {
            const answer = await fetch(CERTIFICATES_URL, { signal: AbortSignal.timeout(5000) });
            if (!answer.ok) throw new Error(`${CERTIFICATES_URL} answered ${answer.status}`);
            const [, seconds] = /max-age=(\d+)/.exec(answer.headers.get('Cache-Control') ?? '') ?? [];
            this.certificates = new Map(Object.entries(await answer.json()));
            this.certificatesExpireAt = Date.now() + Number(seconds ?? 0) * 1000;
        }
        return this.certificates;
    }
}
