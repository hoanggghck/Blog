import { IsNotEmpty, IsOptional, IsEnum, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BlogStatus } from '../enums/blog-status.enum';

export class CreateBlogDto {
    @IsNotEmpty()
    title: string;

    @IsNotEmpty()
    slug: string;

    @IsNotEmpty()
    @IsString()
    content: string;

    @IsNotEmpty()
    categoryId: string;

    @IsNotEmpty()
    tagId: string;

    @IsOptional()
    @IsEnum(BlogStatus)
    status?: BlogStatus;
}

/** The multipart form of `CreateBlogDto`. Documentation only: multer takes the file out before validation. */
export class CreateBlogFormDto extends CreateBlogDto {
    @ApiProperty({ type: 'string', format: 'binary', required: false })
    thumbnail?: unknown;
}
