import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Query } from '@nestjs/common';

import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { BaseResponse } from 'src/base/base.response';
import { Roles } from 'src/common/decorator/roles.decorator';
import { ROLES } from 'src/common/constant/role';
import { UserInfoDto, UserListDto } from './dto/user.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';
import { ParseIdPipe } from 'src/common/validation/id';

@Roles(ROLES.ADMIN)
@Controller('user')
export class UserController extends BaseResponse {
    constructor(
        private readonly userService: UserService,
    ){
        super();
    }
    
    @ApiResult(UserListDto)
    @Get()
    async findAll(@Query() { page, limit }: UserQueryDto) {
        return this.success({
            message: 'Lấy danh sách user thành công',
            result: await this.userService.findAll(page, limit),
        });
    }

    @ApiResult(UserInfoDto)
    @Get(':id')
    async findOne(@Param('id', ParseIdPipe) id: number) {
        return this.success({
            message: 'Thành công',
            result: await this.userService.findOne(id),
        })
    }
    
    @ApiResult(String)
    @Patch(':id')
    update(@Param('id', ParseIdPipe) id: number, @Body() updateUserDto: UpdateUserDto) {
        return this.userService.update(id, updateUserDto);
    }

    @ApiResult(String)
    @Delete(':id')
    remove(@Param('id', ParseIdPipe) id: number) {
        return this.userService.remove(id);
    }

}
