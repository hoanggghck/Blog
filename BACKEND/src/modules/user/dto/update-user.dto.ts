import { IsNotEmpty, IsString, MinLength } from 'class-validator';

import { IsEmailAddress } from 'src/common/validation/email';

export class UpdateUserDto {
    @IsString({ message: 'Tên đăng nhập phải là chữ' })
    @IsNotEmpty({ message: 'Tên đăng nhập không được để trống' })
    username: string;

    @MinLength(6, { message: 'Email phải có ít nhất 6 ký tự' })
    @IsEmailAddress()
    email: string;
}
