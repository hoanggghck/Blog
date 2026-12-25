import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { ROLES } from 'src/common/constant/role';
import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';
import { CategoryDto } from './dto/category.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';
import { ParseIdPipe } from 'src/common/validation/id';

@Controller('category')
export class CategoryController extends BaseResponse {
    constructor(private readonly categoryService: CategoryService) {
        super()
    }

    @Roles(ROLES.ADMIN)
    @ApiResult(Boolean)
    @Post()
    async create(@Body() createCategoryDto: CreateCategoryDto) {
        return this.success({
            message: 'Tạo thành công',
            result: await this.categoryService.create(createCategoryDto),
        });
    }

    @Public()   
    @ApiResult([CategoryDto])
    @Get()
    async findAll() {
        return this.success({
            message: 'Lấy danh sách thành công',
            result: await this.categoryService.findAll()
        });
    }

    @ApiResult(CategoryDto)
    @Get(':id')
    async findOne(@Param('id', ParseIdPipe) id: number) {
        return this.success({
            message: 'Lấy mục thành công',
            result: await this.categoryService.findOne(id),
        });
    }

    @Roles(ROLES.ADMIN)
    @ApiResult(Boolean)
    @Put(':id')
    async update(@Param('id', ParseIdPipe) id: number, @Body() dto: UpdateCategoryDto) {
        return this.success({
            message: 'Cập nhật mục thành công',
            result: await this.categoryService.update(id, dto),
        });
    }

    @Roles(ROLES.ADMIN)
    @ApiResult(Boolean)
    @Delete(':id')
    async remove(@Param('id', ParseIdPipe) id: number) {
        return this.success({
            message: 'Xóa mục thành công',
            result: await this.categoryService.remove(id),
        });
    }
}
