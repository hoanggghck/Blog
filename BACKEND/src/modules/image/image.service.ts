import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { mkdir, rm, writeFile } from 'fs/promises';
import { basename, join } from 'path';
import { Repository } from 'typeorm';

import { IMAGE_FOLDER } from 'src/common/constant/image-folder';
import { ROLES } from 'src/common/constant/role';
import { toWebp } from 'src/utils/to-webp';
import { UserService } from '../user/user.service';
import { Image } from './entities/image.entity';

@Injectable()
export class ImageService {
    constructor(
        @InjectRepository(Image)
        private readonly imageRepository: Repository<Image>,
        private readonly userService: UserService,
    ) {}

    async uploadImage(file: Express.Multer.File | undefined, ownerId: number) {
        if (!file) throw new BadRequestException('Không có file upload');

        const { data, info } = await toWebp(file.buffer);
        const filename = `${randomUUID()}.webp`;
        await mkdir(IMAGE_FOLDER, { recursive: true });
        await writeFile(join(IMAGE_FOLDER, filename), data);

        const image = this.imageRepository.create({
            filename,
            mimetype: 'image/webp',
            url: `/images/${filename}`,
            width: info.width,
            height: info.height,
            ownerId,
        });
        return this.imageRepository.save(image);
    }

    async getImage(id: number) {
        const image = await this.imageRepository.findOne({ where: { id } });
        if (!image) throw new NotFoundException('Ảnh không tồn tại');
        return image;
    }

    /** The owner can delete an image, and so can an admin. */
    async remove(id: number, userId: number) {
        const image = await this.getImage(id);
        if (image.ownerId !== userId && !(await this.userService.hasRole(userId, ROLES.ADMIN))) {
            throw new ForbiddenException('Bạn không có quyền xóa ảnh này');
        }

        // The file last. If this fails halfway, a file is left over, and not an image without its file.
        await this.imageRepository.remove(image);
        await rm(join(IMAGE_FOLDER, basename(image.filename)), { force: true });
        return { success: true };
    }
}
