import { IsNotEmpty, IsOptional, IsEnum, IsString } from 'class-validator';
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
