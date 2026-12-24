import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { ROLES } from 'src/common/constant/role';
import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';

@Controller('category')
export class CategoryController extends BaseResponse {
    constructor(private readonly categoryService: CategoryService) {
        super()
    }

    @Roles(ROLES.ADMIN)
    @Post()
    async create(@Body() createCategoryDto: CreateCategoryDto) {
        return this.success({
            message: 'Tạo thành công',
            result: await this.categoryService.create(createCategoryDto),
        });
    }

    @Public()   
    @Get()
    async findAll() {
        return this.success({
            message: 'Lấy danh sách thành công',
            result: await this.categoryService.findAll()
        });
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.success({
            message: 'Lấy mục thành công',
            result: await this.categoryService.findOne(+id),
        });
    }

    @Roles(ROLES.ADMIN)
    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
        return this.success({
            message: 'Cập nhật mục thành công',
            result: await this.categoryService.update(+id, dto),
        });
    }

    @Roles(ROLES.ADMIN)
    @Delete(':id')
    async remove(@Param('id') id: string) {
        return this.success({
            message: 'Xóa mục thành công',
            result: await this.categoryService.remove(+id),
        });
    }
}
