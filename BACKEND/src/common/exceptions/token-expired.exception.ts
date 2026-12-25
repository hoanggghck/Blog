import { UnauthorizedException } from '@nestjs/common';

/** The client refreshes its token when it sees this code. Any other 401 ends its session. */
export class TokenExpiredException extends UnauthorizedException {
    constructor() {
        super({ code: 'ACCESS_TOKEN_EXPIRED', message: 'Phiên đăng nhập đã hết hạn' });
    }
}
