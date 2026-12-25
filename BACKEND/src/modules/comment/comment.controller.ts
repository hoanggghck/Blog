import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';
import { CommentDto } from './dto/comment.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';
import { ParseIdPipe } from 'src/common/validation/id';
import { Throttle } from 'src/common/throttle/throttle.guard';

@Controller('comment')
export class CommentController extends BaseResponse {
  constructor(private readonly commentService: CommentService) {
    super()
  }
  @Throttle('comment', 10, 1)
  @ApiResult(CommentDto)
  @Post()
  async create(@Body() dto: CreateCommentDto, @Req() req: any) {
    return this.success({
      message: 'Tạo comment thành công',
      result: await this.commentService.create(dto, req.userId),
    });
  }
  
  @Public()
  @ApiResult([CommentDto])
  @Get('blog/:blogId')
  async getCommentsByBlogId(@Param('blogId', ParseIdPipe) blogId: number) {
    return this.success({
      message: 'Lấy danh sách comment thành công',
      result: await this.commentService.getCommentsByBlogId(blogId),
    });
  }
}
