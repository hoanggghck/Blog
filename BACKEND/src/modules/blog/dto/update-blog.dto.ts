import { PartialType } from '@nestjs/swagger';
import { CreateBlogDto, CreateBlogFormDto } from './create-blog.dto';

export class UpdateBlogDto extends PartialType(CreateBlogDto) {}

export class UpdateBlogFormDto extends PartialType(CreateBlogFormDto) {}
