import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Put, UploadedFile, UseInterceptors, Query } from '@nestjs/common';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';

import { BlogService } from './blog.service';
import { CreateBlogDto, CreateBlogFormDto } from './dto/create-blog.dto';
import { UpdateBlogDto, UpdateBlogFormDto } from './dto/update-blog.dto';
import { BlogQueryDto } from './dto/blog-query.dto';
import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';
import { BlogDto, BlogListDto, CategoryCountDto } from './dto/blog.dto';
import { IdDto, SuccessDto } from 'src/common/dto/result.dto';
import { PageQueryDto } from 'src/common/dto/page-query.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';
import { ParseIdPipe } from 'src/common/validation/id';
import { Throttle } from 'src/common/throttle/throttle.guard';
import { ImageInterceptor } from '../image/image.interceptor';

@Controller('blog')
export class BlogController extends BaseResponse {
    constructor(private readonly blogService: BlogService) {
        super()
    }

    @Throttle('upload', 30, 15)
    @ApiConsumes('multipart/form-data')
    @ApiBody({ type: CreateBlogFormDto })
    @ApiResult(IdDto)
    @Post()
    @UseInterceptors(ImageInterceptor('thumbnail'))
    async create(
        @Body() dto: CreateBlogDto,
        @Req() req: any,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.success({
            message: 'Tạo thành công',
            result: await this.blogService.create(dto, req.userId, file),
        });
    }

    @Public()
    @ApiResult(BlogListDto)
    @Get()
    async findAll(@Query() query: BlogQueryDto) {
        return this.success({
            message: 'Lấy danh sách thành công',
            result: await this.blogService.findAll(query),
        });
    }

    @Public()
    @ApiResult([CategoryCountDto])
    @Get('count-category')
    async countCategory() {
        return this.success({
            message: 'Lấy danh sách category thành công',
            result: await this.blogService.countPostsByCategory(),
        });
    }
    @ApiResult(BlogListDto)
    @Get('full')
    async findAllFull(@Req() req: any, @Query() query: PageQueryDto) {
        return this.success({
            message: 'Lấy danh sách thành công',
            result: await this.blogService.findAllFull(req.userId, query),
        });
    }

    @Public()
    @ApiResult(BlogDto)
    @Get(':id')
    async findOne(@Param('id', ParseIdPipe) id: number) {
        return this.success({
            message: 'Lấy blog thành công',
            result: await this.blogService.findOne(id),
        });
    }

    @Throttle('upload', 30, 15)
    @ApiConsumes('multipart/form-data')
    @ApiBody({ type: UpdateBlogFormDto })
    @ApiResult(IdDto)
    @Put(':id')
    @UseInterceptors(ImageInterceptor('thumbnail'))
    async update(
        @Param('id', ParseIdPipe) id: number,
        @Body() dto: UpdateBlogDto,
        @Req() req: any,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.success({
            message: 'Cập nhật blog thành công',
            result: await this.blogService.update(id, dto, req.userId, file),
        });
    }

    @ApiResult(SuccessDto)
    @Delete(':id')
    async remove(@Param('id', ParseIdPipe) id: number, @Req() req: any) {
        return this.success({
            message: 'Xóa blog thành công',
            result: await this.blogService.remove(id, req.userId),
        });
    }
}
