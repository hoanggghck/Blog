import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

import { MAX_INT } from '../validation/id';

const PAGE = { message: 'Số trang không hợp lệ' };
const LIMIT = { message: 'Số mục mỗi trang phải từ 1 đến 50' };

/** The query of a list that comes in pages. */
export class PageQueryDto {
    @ApiPropertyOptional()
    @Type(() => Number)
    @IsInt(PAGE)
    @Min(1, PAGE)
    @Max(MAX_INT, PAGE)
    page: number = 1;

    @ApiPropertyOptional()
    @Type(() => Number)
    @IsInt(LIMIT)
    @Min(1, LIMIT)
    @Max(50, LIMIT)
    limit: number = 12;
}
