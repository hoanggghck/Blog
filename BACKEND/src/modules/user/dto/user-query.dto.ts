import { ApiPropertyOptional } from '@nestjs/swagger';

import { PageQueryDto } from 'src/common/dto/page-query.dto';

export class UserQueryDto extends PageQueryDto {
    @ApiPropertyOptional()
    limit: number = 10;
}
