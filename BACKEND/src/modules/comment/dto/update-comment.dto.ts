import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateCommentDto {
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @MaxLength(2000, { message: 'Bình luận tối đa 2000 ký tự' })
    @IsString({ message: 'Nội dung phải là chữ' })
    @IsNotEmpty({ message: 'Nội dung không được để trống' })
    content: string;
}
