import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';

import { BaseResponse } from 'src/base/base.response';
import { ApiResult } from 'src/common/decorator/api-result.decorator';
import { Public } from 'src/common/decorator/public.router';
import { PageQueryDto } from 'src/common/dto/page-query.dto';
import { SuccessDto } from 'src/common/dto/result.dto';
import { Throttle } from 'src/common/throttle/throttle.guard';
import { ParseIdPipe } from 'src/common/validation/id';
import { CommentService } from './comment.service';
import { CommentDto, CommentListDto } from './dto/comment.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Controller('comment')
export class CommentController extends BaseResponse {
    constructor(private readonly commentService: CommentService) {
        super();
    }

    @Throttle('comment', 10, 1)
    @ApiResult(CommentDto)
    @Post()
    async create(@Body() dto: CreateCommentDto, @Req() req: any) {
        return this.success({
            message: 'Tạo bình luận thành công',
            result: await this.commentService.create(dto, req.userId),
        });
    }

    @Public()
    @ApiResult(CommentListDto)
    @Get('blog/:blogId')
    async getCommentsByBlogId(@Param('blogId', ParseIdPipe) blogId: number, @Query() query: PageQueryDto) {
        return this.success({
            message: 'Lấy danh sách bình luận thành công',
            result: await this.commentService.findByBlog(blogId, query),
        });
    }

    @Throttle('comment', 10, 1)
    @ApiResult(CommentDto)
    @Patch(':id')
    async update(@Param('id', ParseIdPipe) id: number, @Body() dto: UpdateCommentDto, @Req() req: any) {
        return this.success({
            message: 'Sửa bình luận thành công',
            result: await this.commentService.update(id, dto, req.userId),
        });
    }

    @ApiResult(SuccessDto)
    @Delete(':id')
    async remove(@Param('id', ParseIdPipe) id: number, @Req() req: any) {
        return this.success({
            message: 'Xóa bình luận thành công',
            result: await this.commentService.remove(id, req.userId),
        });
    }
}
