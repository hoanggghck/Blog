import { BadRequestException, Controller, Get, Param, ParseEnumPipe } from '@nestjs/common';
import { ApiParam } from '@nestjs/swagger';

import { BaseResponse } from 'src/base/base.response';
import { ApiResult } from 'src/common/decorator/api-result.decorator';
import { Public } from 'src/common/decorator/public.router';
import { BlogSummaryDto } from '../blog/dto/blog.dto';
import { Period } from './enums/period.enum';
import { ReactionService } from './reaction.service';

const ParsePeriodPipe = new ParseEnumPipe(Period, {
    exceptionFactory: () => new BadRequestException('Khoảng thời gian không hợp lệ'),
});

/** Ten posts at most, up to five minutes behind the likes. */
@Controller('blogs')
export class RankingController extends BaseResponse {
    constructor(private readonly reactionService: ReactionService) {
        super();
    }

    /** The most liked posts of all time. */
    @Public()
    @ApiResult([BlogSummaryDto])
    @Get('popular')
    async getPopular() {
        return this.success({
            message: 'Lấy danh sách thành công',
            result: await this.reactionService.getRanking(),
        });
    }

    /** The posts that got the most likes within the last day, week, month or year. */
    @Public()
    @ApiParam({ name: 'period', enum: Period })
    @ApiResult([BlogSummaryDto])
    @Get('hot/:period')
    async getHot(@Param('period', ParsePeriodPipe) period: Period) {
        return this.success({
            message: 'Lấy danh sách thành công',
            result: await this.reactionService.getRanking(period),
        });
    }
}
