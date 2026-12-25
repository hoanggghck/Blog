import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ImageService } from './image.service';
import { Image } from './entities/image.entity';
import { ImageController } from './image.controller';
import { UserModule } from '../user/user.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Image]),
        UserModule,
    ],
    controllers: [ImageController],
    providers: [ImageService],
    exports: [TypeOrmModule, ImageService]
})
export class ImageModule {}
