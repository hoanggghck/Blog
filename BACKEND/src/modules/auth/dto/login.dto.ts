import { MinLength } from 'class-validator';

import { IsEmailAddress } from 'src/common/validation/email';

export class LoginDto {
    @IsEmailAddress()
    email: string;

    @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' })
    password: string;
}
