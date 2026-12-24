import { Controller, Post, Body, Req, UseGuards, Get } from '@nestjs/common';
import { ApiBody, ApiHeader } from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';
import { TokenDto } from './dto/token.dto';
import { GoogleLoginDto } from './dto/google-login.dto';
import { UserInfoDto } from 'src/modules/user/dto/user.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';

@Controller()
export class AuthController extends BaseResponse {
    constructor(private readonly authService: AuthService) {
        super()
    }

    @Public()
    @ApiResult(TokenDto)
    @Post('register')
    async register(@Body() registerDto: RegisterDto) {
        return this.success({
            message: 'Đăng ký người dùng thành công',
            result: await this.authService.register(registerDto)
        });
    }

    @Public()
    @ApiResult(TokenDto)
    @Post('login')
    async login(@Body() loginDto: LoginDto) {
        return this.success<TokenDto>({
            message: 'Đăng nhập thành công',
            result: await this.authService.login(loginDto),
        });
    }

    @Public()
    @ApiHeader({ name: 'refreshToken', required: true })
    @ApiResult(TokenDto)
    @Get('refresh')
    async refreshTokens(@Req() req) {
        return this.success<TokenDto>({
            message: 'Làm mới token thành công',
            result: await this.authService.refreshTokens(req.headers['refreshtoken'])
        });
    }

    @ApiResult(UserInfoDto)
    @Get('info')
        async getInfo(@Req() req) {
            return this.success({
                message: 'Thành công',
                result: await this.authService.getInfo(req.userId),
            })
        }

    @ApiResult(Boolean)
    @Get('logout')
    async logout(@Req() req) {
        return this.success<boolean>({
            message: 'Đăng xuất thành công',
            result: await this.authService.logout(req.userId),
        });
    }

    @Public()
    @ApiBody({ type: GoogleLoginDto })
    @ApiResult(TokenDto)
    @Post('google-login')
    async googleLogin(@Body('accessToken') accessToken: string) {
        return this.success({
            message: 'Đăng nhập Google thành công',
            result: await this.authService.googleLoginWithAccessToken(accessToken),
        });
    }
}
