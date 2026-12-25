import { Controller, Post, Body, Req, Res, Get, HttpCode, HttpStatus, UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';
import { TokenDto } from './dto/token.dto';
import { GoogleLoginDto } from './dto/google-login.dto';
import { UserInfoDto } from 'src/modules/user/dto/user.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';
import { Throttle } from 'src/common/throttle/throttle.guard';
import { clearSessionCookies, readRefreshToken, setSessionCookies } from './session-cookies';

type Tokens = { accessToken: string; refreshToken: string; expiresAt: Date };

@Controller()
export class AuthController extends BaseResponse {
    constructor(private readonly authService: AuthService) {
        super()
    }

    /** The refresh token goes into a cookie, so only the access token is in the answer. */
    private answerWith(res: Response, tokens: Tokens): TokenDto {
        setSessionCookies(res, tokens.refreshToken, tokens.expiresAt);
        return { accessToken: tokens.accessToken };
    }

    /** The new session takes the place of the one that this browser had, which nobody could end any more. */
    private async signIn(req: Request, res: Response, tokens: Tokens) {
        await this.authService.logout(readRefreshToken(req));
        return this.answerWith(res, tokens);
    }

    @Public()
    @Throttle('sign-in', 100, 15)
    @ApiResult(TokenDto)
    @Post('register')
    async register(@Body() registerDto: RegisterDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
        return this.success({
            message: 'Đăng ký người dùng thành công',
            result: await this.signIn(req, res, await this.authService.register(registerDto)),
        });
    }

    @Public()
    @Throttle('sign-in', 100, 15)
    @ApiResult(TokenDto)
    @Post('login')
    async login(@Body() loginDto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
        return this.success<TokenDto>({
            message: 'Đăng nhập thành công',
            result: await this.signIn(req, res, await this.authService.login(loginDto)),
        });
    }

    /** Reads the refresh token from its cookie, and sets the one to send next time. */
    @Public()
    @Throttle('refresh', 600, 15)
    @ApiResult(TokenDto)
    @HttpCode(HttpStatus.OK)
    @Post('refresh')
    async refreshTokens(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        const tokens = await this.authService.refreshTokens(readRefreshToken(req));
        if (!tokens) {
            // The browser must not ask again. After any other failure the session may still be good.
            clearSessionCookies(res);
            throw new UnauthorizedException('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
        }
        return this.success<TokenDto>({ message: 'Làm mới token thành công', result: this.answerWith(res, tokens) });
    }

    @ApiResult(UserInfoDto)
    @Get('info')
        async getInfo(@Req() req) {
            return this.success({
                message: 'Thành công',
                result: await this.authService.getInfo(req.userId),
            })
        }

    /** Ends the session of this browser. Needs only the cookie, so an expired access token does not matter. */
    @Public()
    @ApiResult(Boolean)
    @HttpCode(HttpStatus.OK)
    @Post('logout')
    async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
        await this.authService.logout(readRefreshToken(req));
        clearSessionCookies(res);
        return this.success<boolean>({ message: 'Đăng xuất thành công', result: true });
    }

    @Public()
    @Throttle('sign-in', 100, 15)
    @ApiResult(TokenDto)
    @Post('google-login')
    async googleLogin(@Body() { idToken }: GoogleLoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
        return this.success({
            message: 'Đăng nhập Google thành công',
            result: await this.signIn(req, res, await this.authService.googleLogin(idToken)),
        });
    }
}
