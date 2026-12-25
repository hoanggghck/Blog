import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Query } from '@nestjs/common';
import { ApiParam, ApiQuery } from '@nestjs/swagger';

import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { BaseResponse } from 'src/base/base.response';
import { Roles } from 'src/common/decorator/roles.decorator';
import { ROLES } from 'src/common/constant/role';
import { UserInfoDto, UserListDto } from './dto/user.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';

@Roles(ROLES.ADMIN)
@Controller('user')
export class UserController extends BaseResponse {
    constructor(
        private readonly userService: UserService,
    ){
        super();
    }
    
    @ApiQuery({ name: 'page', type: Number, required: false })
    @ApiQuery({ name: 'limit', type: Number, required: false })
    @ApiResult(UserListDto)
    @Get()
    async findAll(
        @Query('page') page: string = '1',
        @Query('limit') limit: string = '10',
    ) {
        const pageNum = parseInt(page, 10) || 1;
        const limitNum = parseInt(limit, 10) || 10;
        return this.success({
            message: 'Lấy danh sách user thành công',
            result: await this.userService.findAll(pageNum, limitNum),
        });
    }

    @ApiParam({ name: 'id', type: Number })
    @ApiResult(UserInfoDto)
    @Get(':id')
    async findOne(@Param('id') id: number) {
        return this.success({
            message: 'Thành công',
            result: await this.userService.findOne(id),
        })
    }
    
    @ApiParam({ name: 'id', type: Number })
    @ApiResult(String)
    @Patch(':id')
    update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
        return this.userService.update(+id, updateUserDto);
    }

    @ApiParam({ name: 'id', type: Number })
    @ApiResult(String)
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.userService.remove(+id);
    }

}
