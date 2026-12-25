import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
    @IsString({ message: 'Tên đăng nhập phải là chữ' })
    @IsNotEmpty({ message: 'Tên đăng nhập không được để trống' })
    username: string;

    @MinLength(6, { message: 'Email phải có ít nhất 6 ký tự' })
    @IsEmail({}, { message: 'Email không hợp lệ' })
    email: string;
}
