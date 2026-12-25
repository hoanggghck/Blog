import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { rejectDuplicate, rejectInUse } from 'src/common/exceptions/db-conflict';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { Tag } from './entities/tag.entity';

@Injectable()
export class TagService {
    constructor(
        @InjectRepository(Tag)
        private readonly tagRepo: Repository<Tag>,
    ) {}

    async create(dto: CreateTagDto) {
        await rejectDuplicate(this.tagRepo.save(this.tagRepo.create(dto)), 'Tên hoặc slug đã tồn tại');
        return true;
    }

    async findAll() {
        return this.tagRepo.find({ order: { createdAt: 'DESC' } });
    }

    async findOne(id: number) {
        const tag = await this.tagRepo.findOne({ where: { id } });
        if (!tag) throw new NotFoundException('Không tìm thấy tag này');
        return tag;
    }

    async update(id: number, dto: UpdateTagDto) {
        const tag = await this.findOne(id);
        Object.assign(tag, dto);
        await rejectDuplicate(this.tagRepo.save(tag), 'Tên hoặc slug đã tồn tại');
        return true;
    }

    async remove(id: number) {
        const tag = await this.findOne(id);
        await rejectInUse(this.tagRepo.remove(tag), 'Thẻ đang có bài viết nên không thể xóa');
        return true;
    }
}
