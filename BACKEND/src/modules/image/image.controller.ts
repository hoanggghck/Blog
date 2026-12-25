import {
    Controller,
    Post,
    Get,
    Param,
    Delete,
    Req,
    UseInterceptors,
    UploadedFile,
} from '@nestjs/common';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import type { Express } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';

import { ImageService } from './image.service';
import { BaseResponse } from 'src/base/base.response';
import { ImageDto } from './dto/image.dto';
import { SuccessDto } from 'src/common/dto/result.dto';
import { ApiResult } from 'src/common/decorator/api-result.decorator';
import { ParseIdPipe } from 'src/common/validation/id';
import { Throttle } from 'src/common/throttle/throttle.guard';
  
@Controller('images')
export class ImageController extends BaseResponse {
    constructor(private readonly imageService: ImageService) {
        super();
    }

    @Throttle('upload', 30, 15)
    @ApiConsumes('multipart/form-data')
    @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } }, required: ['file'] } })
    @ApiResult(ImageDto)
    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async upload(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
        return this.success({
            message: 'Upload ảnh thành công',
            result: await this.imageService.uploadImage(file, req.userId),
        });
    }

    @ApiResult(ImageDto)
    @Get(':id')
    async getImage(@Param('id', ParseIdPipe) id: number) {
        return this.success({
            message: 'Lấy ảnh thành công',
            result: await this.imageService.getImage(id),
        });
    }

    @ApiResult(SuccessDto)
    @Delete(':id')
    async remove(@Param('id', ParseIdPipe) id: number, @Req() req: any) {
        return this.success({
            message: 'Xóa ảnh thành công',
            result: await this.imageService.remove(id, req.userId),
        });
    }
}
  