import { IsNotEmpty, IsString } from 'class-validator';

import { IsId } from 'src/common/validation/id';

export class CreateCommentDto {
    @IsString({ message: 'Nội dung phải là chữ' })
    @IsNotEmpty({ message: 'Nội dung không được để trống' })
    content: string;

    @IsId('Bài viết không hợp lệ')
    blogId: number;
}
