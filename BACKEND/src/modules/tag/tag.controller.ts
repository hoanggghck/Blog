import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { ApiParam } from '@nestjs/swagger';
import { TagService } from './tag.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { ROLES } from 'src/common/constant/role';
import { BaseResponse } from 'src/base/base.response';
import { Public } from 'src/common/decorator/public.router';
import { TagDto } from './dto/tag.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';

@Controller('tag')
export class TagController extends BaseResponse {
    constructor(private readonly tagService: TagService) {
        super()
    }

    @Roles(ROLES.ADMIN)
    @ApiResult(Boolean)
    @Post()
    async create(@Body() createTagDto: CreateTagDto) {
        return this.success({
            message: 'Tạo thành công',
            result: await this.tagService.create(createTagDto),
        });
    }

    @Public()
    @ApiResult([TagDto])
    @Get()
    async findAll() {
        const items = await this.tagService.findAll();
        return this.success({
            message: 'Lấy danh sách thành công',
            result: await this.tagService.findAll()
        });
    }

    @ApiParam({ name: 'id', type: Number })
    @ApiResult(TagDto)
    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.success({
            message: 'Lấy mục thành công',
            result: await this.tagService.findOne(+id),
        });
    }

    @Roles(ROLES.ADMIN)
    @ApiParam({ name: 'id', type: Number })
    @ApiResult(Boolean)
    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateTagDto) {
        return this.success({
            message: 'Cập nhật mục thành công',
            result: await this.tagService.update(+id, dto),
        });
    }

    @Roles(ROLES.ADMIN)
    @ApiParam({ name: 'id', type: Number })
    @ApiResult(Boolean)
    @Delete(':id')
    async remove(@Param('id') id: string) {
        return this.success({
            message: 'Xóa mục thành công',
            result: await this.tagService.remove(+id),
        });
    }
}
