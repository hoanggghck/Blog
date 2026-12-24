import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Put, UploadedFile, UseInterceptors, Query } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiParam, ApiQuery } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

import { BlogService } from './blog.service';
import { CreateBlogDto, CreateBlogFormDto } from './dto/create-blog.dto';
import { UpdateBlogDto, UpdateBlogFormDto } from './dto/update-blog.dto';
import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';
import { BlogDto, BlogListDto, CategoryCountDto } from './dto/blog.dto';
import { IdDto, SuccessDto } from 'src/common/dto/result.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';

@Controller('blog')
export class BlogController extends BaseResponse {
    constructor(private readonly blogService: BlogService) {
        super()
    }

    @ApiConsumes('multipart/form-data')
    @ApiBody({ type: CreateBlogFormDto })
    @ApiResult(IdDto)
    @Post()
    @UseInterceptors(FileInterceptor('thumbnail'))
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
    @ApiQuery({ name: 'page', type: Number, required: false })
    @ApiQuery({ name: 'limit', type: Number, required: false })
    @ApiQuery({ name: 'keyword', type: String, required: false })
    @ApiQuery({ name: 'category_id', type: Number, required: false })
    @ApiResult(BlogListDto)
    @Get()
    async findAll(
        @Query('page') page: string = '1',
        @Query('limit') limit: string = '12',
        @Query('keyword') keyword: string,
        @Query('category_id') category_id: string,
    ) {
        return this.success({
            message: 'Lấy danh sách thành công',
            result: await this.blogService.findAll(parseInt(page, 10), parseInt(limit, 10), keyword, category_id),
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
    @ApiQuery({ name: 'page', type: Number, required: false })
    @ApiResult(BlogListDto)
    @Get('full')
    async findAllFull(
        @Req() req: any,
        @Query('page') page: string = '1',
    ) {
        return this.success({
            message: 'Lấy danh sách thành công',
            result: await this.blogService.findAllFull(req.userId, parseInt(page, 10), 12),
        });
    }

    @Public()
    @ApiParam({ name: 'id', type: Number })
    @ApiResult(BlogDto)
    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.success({
            message: 'Lấy blog thành công',
            result: await this.blogService.findOne(+id),
        });
    }

    @ApiConsumes('multipart/form-data')
    @ApiParam({ name: 'id', type: Number })
    @ApiBody({ type: UpdateBlogFormDto })
    @ApiResult(IdDto)
    @Put(':id')
    @UseInterceptors(FileInterceptor('thumbnail'))
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateBlogDto,
        @Req() req: any,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.success({
            message: 'Cập nhật blog thành công',
            result: await this.blogService.update(+id, dto, req.userId, file),
        });
    }

    @ApiParam({ name: 'id', type: Number })
    @ApiResult(SuccessDto)
    @Delete(':id')
    async remove(@Param('id') id: string, @Req() req: any) {
        return this.success({
            message: 'Xóa blog thành công',
            result: await this.blogService.remove(+id, req.userId),
        });
    }
}
