import { BadRequestException, ForbiddenException, Injectable, NotFoundException, UnsupportedMediaTypeException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';

import { Image } from './entities/image.entity';
import { slugifyFilename } from 'src/utils';
import { ROLES } from 'src/common/constant/role';
import { UserService } from '../user/user.service';

@Injectable()
export class ImageService {
    constructor(
        @InjectRepository(Image)
        private readonly imageRepository: Repository<Image>,
        private readonly userService: UserService,
    ) {}

    async uploadImage(file: Express.Multer.File, ownerId: number) {
        if (!file) throw new BadRequestException('Không có file upload');
        const MAX_SIZE = 5 * 1024 * 1024; // 5MB
        if (file.size > MAX_SIZE) {
            throw new UnsupportedMediaTypeException('Kích thước file vượt quá 5MB');
        }
        const allowedExt = ['.png', '.jpg', '.jpeg'];
        const ext = path.extname(file.originalname).toLowerCase();

        if (!allowedExt.includes(ext)) {
            throw new UnsupportedMediaTypeException('Định dạng file không hợp lệ. Chỉ cho phép PNG, JPG, JPEG');
        }
        // 1. Lưu file ra public/images
        const uploadDir = path.join(process.cwd(), 'public', 'images');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        const filename = `${Date.now()}-${slugifyFilename(file.originalname)}`;
        const filePath = path.join(uploadDir, filename);
        fs.writeFileSync(filePath, file.buffer);

        const image = this.imageRepository.create({
            filename: filename,
            mimetype: file.mimetype,
            data: file.buffer,
            url: `/images/${filename}`,
            ownerId,
        });

        return await this.imageRepository.save(image);
    }

    async getImage(id: number) {
        const image = await this.imageRepository.findOne({ where: { id } });
        if (!image) throw new NotFoundException('Ảnh không tồn tại');
        return image;
    }

    /** The owner can delete an image, and so can an admin. */
    async remove(id: number, userId: number) {
        const image = await this.imageRepository.findOne({ where: { id } });
        if (!image) throw new NotFoundException('Ảnh không tồn tại');
        if (image.ownerId !== userId && !(await this.userService.hasRole(userId, ROLES.ADMIN))) {
            throw new ForbiddenException('Bạn không có quyền xóa ảnh này');
        }

        // Xóa file trong public/images
        const filePath = path.join(process.cwd(), 'public', 'images', image.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await this.imageRepository.remove(image);

        return { success: true };
    }
}
