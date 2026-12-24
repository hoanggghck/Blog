import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { ApiParam } from '@nestjs/swagger';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';
import { CommentDto } from './dto/comment.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';

@Controller('comment')
export class CommentController extends BaseResponse {
  constructor(private readonly commentService: CommentService) {
    super()
  }
  @ApiResult(CommentDto)
  @Post()
  async create(@Body() dto: CreateCommentDto, @Req() req: any) {
    return this.success({
      message: 'Tạo comment thành công',
      result: await this.commentService.create(dto, req.userId),
    });
  }
  
  @Public()
  @ApiParam({ name: 'blogId', type: Number })
  @ApiResult([CommentDto])
  @Get('blog/:blogId')
  async getCommentsByBlogId(@Param('blogId') blogId: string) {
    return this.success({
      message: 'Lấy danh sách comment thành công',
      result: await this.commentService.getCommentsByBlogId(+blogId),
    });
  }
}
