import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
    @IsString({ message: 'Tên đăng nhập phải là chữ' })
    @IsNotEmpty({ message: 'Tên đăng nhập không được để trống' })
    username: string;

    @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' })
    password: string;
}
