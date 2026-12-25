import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, MaxLength, Min } from 'class-validator';

import { PageQueryDto } from 'src/common/dto/page-query.dto';
import { MAX_INT } from 'src/common/validation/id';

const CATEGORY = { message: 'Danh mục không hợp lệ' };

export class BlogQueryDto extends PageQueryDto {
    /** Text in the title. */
    @IsOptional()
    @MaxLength(255, { message: 'Từ khóa phải là chữ và tối đa 255 ký tự' })
    keyword?: string;

    /** 0 or empty: every category. */
    @IsOptional()
    @Type(() => Number)
    @IsInt(CATEGORY)
    @Min(0, CATEGORY)
    @Max(MAX_INT, CATEGORY)
    category_id?: number;
}
