import { Controller, Post, Get, Param, Body, Delete, Req, ForbiddenException } from '@nestjs/common';
import { ApiParam } from '@nestjs/swagger';
import { ReactionService } from './reaction.service';
import { Public } from 'src/common/decorator/public.router';
import { ReactionDto, ReactionMessageDto, RecommendedBlogDto } from './dto/reaction.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';

@ApiParam({ name: 'blogId', type: Number })
@Controller('blogs/:blogId/reactions')
export class ReactionController {
    constructor(
        private readonly reactionService: ReactionService,
    ) {}
    @ApiResult(ReactionDto)
    @Post()
    async addReaction(
        @Req() req,
    ) {
        const { blogId } = req.params;  
        if(!blogId) {
            throw new ForbiddenException('Thiếu id của blog');
        }        
        if(!req?.user?.sub) {
            throw new ForbiddenException('Sai đầu vào hoặc thiếu thông tin user');
        }
        
        return this.reactionService.addReaction(blogId, req.user.sub);
    }
    @ApiResult(ReactionDto)
    @Delete()
    async removeReaction(
        @Req() req,
    ) {
        const { blogId } = req.params;  
        if(!blogId) {
            throw new ForbiddenException('Thiếu id của blog');
        }        
        if(!req?.user?.sub) {
            throw new ForbiddenException('Sai đầu vào hoặc thiếu thông tin user');
        }
        return this.reactionService.removeReaction(blogId, req.user.sub);
    }

    @Public()
    @ApiResult([String])
    @Get()
    async getReactions(@Param('blogId') blogId: string) {
        return this.reactionService.getReactions(blogId);
    }

    @ApiResult(Boolean)
    @Get('has-reaction')
    async hadReaction(
        @Req() req,
    ) {
        const { blogId } = req.params;
        if(!req?.user?.sub) {
            throw new ForbiddenException('Sai đầu vào hoặc thiếu thông tin user');
        }
        return this.reactionService.hasReacted(blogId, req.user.sub);
    }

    @Public()
    @ApiResult(Number)
    @Get('count')
    async countReactions(@Param('blogId') blogId: string) {
        return this.reactionService.countReactions(blogId);
    }
    
    @ApiResult(ReactionMessageDto)
    @Post("add-likes")
    async addLike(
        @Req() req,
    ) {
        const { blogId } = req.params;  
        if(!blogId) {
            throw new ForbiddenException('Thiếu id của blog');
        }        
        if(!req?.user?.sub) {
            throw new ForbiddenException('Sai đầu vào hoặc thiếu thông tin user');
        }
        
        return this.reactionService.addLike(blogId, req.user.sub);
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
