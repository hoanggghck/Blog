import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { rejectDuplicate, rejectInUse } from 'src/common/exceptions/db-conflict';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoryService {
    constructor(
        @InjectRepository(Category)
        private readonly categoryRepo: Repository<Category>,
    ) {}

    async create(dto: CreateCategoryDto) {
        await rejectDuplicate(this.categoryRepo.save(this.categoryRepo.create(dto)), 'Tên hoặc slug đã tồn tại');
        return true;
    }

    async findAll() {
        return this.categoryRepo.find({ order: { createdAt: 'DESC' } });
    }

    async findOne(id: number) {
        const category = await this.categoryRepo.findOne({ where: { id } });
        if (!category) throw new NotFoundException('Không tìm thấy category này');
        return category;
    }

    async update(id: number, dto: UpdateCategoryDto) {
        const category = await this.findOne(id);
        Object.assign(category, dto);
        await rejectDuplicate(this.categoryRepo.save(category), 'Tên hoặc slug đã tồn tại');
        return true;
    }

    async remove(id: number) {
        const category = await this.findOne(id);
        await rejectInUse(this.categoryRepo.remove(category), 'Danh mục đang có bài viết nên không thể xóa');
        return true;
    }
}
