import { PartialType } from '@nestjs/swagger';
import { CreateBlogDto, CreateBlogFormDto } from './create-blog.dto';

// Without the option, a null would pass every check and then fail in the database.
export class UpdateBlogDto extends PartialType(CreateBlogDto, { skipNullProperties: false }) {}

export class UpdateBlogFormDto extends PartialType(CreateBlogFormDto) {}
