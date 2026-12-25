import { IsNotEmpty, IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

import { IsEmailAddress } from 'src/common/validation/email';

export class RegisterDto {
    @IsString({ message: 'Tên đăng nhập phải là chữ' })
    @IsNotEmpty({ message: 'Tên đăng nhập không được để trống' })
    username: string;
    
    @IsEmailAddress()
    email: string;

    @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' })
    password: string;

    @IsNumber({}, { message: 'Vai trò không hợp lệ' })
    @IsOptional()
    role?: number;
}
