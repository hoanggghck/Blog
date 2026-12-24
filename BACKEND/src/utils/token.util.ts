import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';

import { RefreshTokenExpriredException } from 'src/common/exceptions/refresh-token.exception';
import { TokenExpiredException } from 'src/common/exceptions/token-expired.exception';

const ACCESS_TOKEN_TTL = 15 * 60; // seconds
const REFRESH_TOKEN_TTL = 30 * 24 * 60 * 60; // seconds

type TokenPayloads = {
    access: { sub: number; typ: 'access'; username: string };
    /** The database keeps a hash of `tokenSecret`. */
    refresh: { sub: number; typ: 'refresh'; tokenSecret: string };
};

export const generateTokens = async (
    user: { id: number; name: string },
    jwtService: JwtService,
    refreshTokenExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL * 1000),
) => {
    const tokenSecret = randomUUID();
    const access: TokenPayloads['access'] = { sub: user.id, typ: 'access', username: user.name };
    const refresh: TokenPayloads['refresh'] = { sub: user.id, typ: 'refresh', tokenSecret };
    // Seconds as a number: newer @types/jsonwebtoken rejects a plain string here.
    const refreshTokenTtl = Math.max(1, Math.floor((refreshTokenExpiresAt.getTime() - Date.now()) / 1000));

    const accessToken = jwtService.sign(access, { expiresIn: ACCESS_TOKEN_TTL });
    const refreshToken = jwtService.sign(refresh, { expiresIn: refreshTokenTtl });
    const refreshTokenHash = await bcrypt.hash(tokenSecret, 10);
    return { accessToken, refreshToken, refreshTokenExpiresAt, refreshTokenHash };
};

/** Returns the payload only when the signature, the expiry and the token type are all valid. */
export const verifyToken = <T extends keyof TokenPayloads>(
    jwtService: JwtService,
    token: string | undefined,
    typ: T,
): TokenPayloads[T] => {
    let payload: TokenPayloads[T];
    try {
        payload = jwtService.verify<TokenPayloads[T]>(token ?? '');
    } catch (error) {
        if (error?.name === 'TokenExpiredError') {
            throw typ === 'access' ? new TokenExpiredException() : new RefreshTokenExpriredException();
        }
        throw new UnauthorizedException('Token không hợp lệ');
    }
    // Both tokens share one secret, so without this check one would work in place of the other.
    if (payload.typ !== typ) throw new UnauthorizedException('Token không hợp lệ');
    return payload;
};

export const stripBearer = (header?: string) => header?.replace(/^Bearer /, '');
