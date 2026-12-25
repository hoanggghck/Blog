import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { TokenExpiredException } from 'src/common/exceptions/token-expired.exception';

const ACCESS_TOKEN_TTL = 15 * 60; // seconds

type AccessToken = { sub: number; typ: 'access' };

export const signAccessToken = (jwtService: JwtService, userId: number) => {
    const payload: AccessToken = { sub: userId, typ: 'access' };
    return jwtService.sign(payload, { expiresIn: ACCESS_TOKEN_TTL });
};

/** Returns the payload only when the signature, the expiry and the type are all valid. */
export const verifyAccessToken = (jwtService: JwtService, token: string | undefined): AccessToken => {
    let payload: AccessToken;
    try {
        payload = jwtService.verify<AccessToken>(token ?? '');
    } catch (error) {
        if (error?.name === 'TokenExpiredError') throw new TokenExpiredException();
        throw new UnauthorizedException('Token không hợp lệ');
    }
    // Refresh tokens used to be signed with the same secret, valid for 30 days. They must not work here.
    if (payload.typ !== 'access') throw new UnauthorizedException('Token không hợp lệ');
    return payload;
};

export const stripBearer = (header?: string) => header?.replace(/^Bearer /, '');
