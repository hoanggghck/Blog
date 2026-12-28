import { IsEnum, IsNotEmpty, IsString, MaxLength, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

import { IsId } from 'src/common/validation/id';
import { BlogStatus } from '../enums/blog-status.enum';

export class CreateBlogDto {
    @MaxLength(255, { message: 'Tiêu đề tối đa 255 ký tự' })
    @IsNotEmpty({ message: 'Tiêu đề không được để trống' })
    title: string;

    @MaxLength(255, { message: 'Slug tối đa 255 ký tự' })
    @IsNotEmpty({ message: 'Slug không được để trống' })
    slug: string;

    @IsString({ message: 'Nội dung phải là chữ' })
    @IsNotEmpty({ message: 'Nội dung không được để trống' })
    content: string;

    // A form sends every value as text.
    @Type(() => Number)
    @IsId('Danh mục không hợp lệ')
    categoryId: number;

    @Type(() => Number)
    @IsId('Thẻ không hợp lệ')
    tagId: number;

    @ValidateIf((_, status) => status !== undefined)
    @IsEnum(BlogStatus, { message: 'Trạng thái không hợp lệ' })
    status?: BlogStatus;
}

/** The multipart form of `CreateBlogDto`. Documentation only: multer takes the file out before validation. */
export class CreateBlogFormDto extends CreateBlogDto {
    @ApiProperty({ type: 'string', format: 'binary', required: false })
    thumbnail?: unknown;
}
