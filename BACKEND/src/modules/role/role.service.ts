import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from './entities/role.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RoleService {
    constructor(
        @InjectRepository(Role)
        private readonly roleRepo: Repository<Role>
    ){}

    async create(dto: CreateRoleDto) {
        return this.roleRepo.save(this.roleRepo.create(dto));
    }

    async findAll() {
        return this.roleRepo.find();
    }

    async findOne(id: number) {
        const role = await this.roleRepo.findOne({ where: { id } });
        if (!role) throw new NotFoundException('Không tìm thấy role');
        return role;
    }

    async update(id: number, dto: UpdateRoleDto) {
        const role = await this.findOne(id);
        Object.assign(role, dto);
        return this.roleRepo.save(role);
    }

    async remove(id: number) {
        await this.roleRepo.remove(await this.findOne(id));
        return true;
    }
}
