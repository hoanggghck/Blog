import { Controller, Post, Get, Param, Delete, Req } from '@nestjs/common';
import { ApiParam } from '@nestjs/swagger';
import { ReactionService } from './reaction.service';
import { Public } from 'src/common/decorator/public.router';
import { ReactionDto, ReactionMessageDto, RecommendedBlogDto } from './dto/reaction.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';
import { ParseIdPipe } from 'src/common/validation/id';

@ApiParam({ name: 'blogId', type: Number })
@Controller('blogs/:blogId/reactions')
export class ReactionController {
    constructor(
        private readonly reactionService: ReactionService,
    ) {}
    @ApiResult(ReactionDto)
    @Post()
    async addReaction(@Param('blogId', ParseIdPipe) blogId: number, @Req() req) {
        return this.reactionService.addReaction(blogId, req.userId);
    }
    @ApiResult(ReactionDto)
    @Delete()
    async removeReaction(@Param('blogId', ParseIdPipe) blogId: number, @Req() req) {
        return this.reactionService.removeReaction(blogId, req.userId);
    }

    @Public()
    @ApiResult([String])
    @Get()
    async getReactions(@Param('blogId', ParseIdPipe) blogId: number) {
        return this.reactionService.getReactions(blogId);
    }

    @ApiResult(Boolean)
    @Get('has-reaction')
    async hadReaction(@Param('blogId', ParseIdPipe) blogId: number, @Req() req) {
        return this.reactionService.hasReacted(blogId, req.userId);
    }

    @Public()
    @ApiResult(Number)
    @Get('count')
    async countReactions(@Param('blogId', ParseIdPipe) blogId: number) {
        return this.reactionService.countReactions(blogId);
    }
    
    @ApiResult(ReactionMessageDto)
    @Post("add-likes")
    async addLike(@Param('blogId', ParseIdPipe) blogId: number, @Req() req) {
        return this.reactionService.addLike(blogId, req.userId);
    }

    @Public()
    @ApiResult([String])
    @Get('/popular')
    async getPopular() {
        return this.reactionService.getPopular();
    }

    @Public()
    @ApiParam({ name: 'period', enum: ['day', 'week', 'month', 'year'] })
    @ApiResult([String])
    @Get('/hot/:period')
    async getHot(@Param('period') period: 'day' | 'week' | 'month' | 'year') {
        return this.reactionService.getHot(period);
    }

    @Public()
    @ApiResult([RecommendedBlogDto])
    @Get('/recommend')
    async getRecommended(@Req() req) {
        const userTagIds = req.user?.tagIds || [];
        return this.reactionService.getRecommended(userTagIds);
    }

}
