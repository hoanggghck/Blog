
import { BadGatewayException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { DeepPartial, In, Repository } from 'typeorm';
import type { Role } from 'src/modules/role/entities/role.entity';
import { ROLES } from 'src/common/constant/role';
import { rejectDuplicate, rejectInUse } from 'src/common/exceptions/db-conflict';

/** The role of a new user. */
const BLOGGER = { id: 2 } as Role;

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private userRepo: Repository<User>,
    ) {}
    private checkUserEsist = async (id: number) => {
        const user = await this.userRepo.findOne({
            where: { id: id }
        });
        if (!user) throw new NotFoundException('Không tìm thấy người dùng');
        return user;
    }

    /** Always false for a banned or deleted user. */
    async hasRole(id: number | undefined, ...roles: ROLES[]): Promise<boolean> {
        // TypeORM skips an undefined condition, so without this check any user with the role would match.
        if (!id) return false;
        return this.userRepo.existsBy({ id, isActive: true, status: 1, role: { name: In(roles) } });
    }

    /** The result holds the password hash, so it must not leave the server. */
    findByEmail(email: string) {
        return this.userRepo.findOneBy({ email });
    }

    findByGoogleId(googleId: string) {
        return this.userRepo.findOneBy({ googleId });
    }

    /** Adds a user, or saves the changes to one. Whoever has no role yet becomes a blogger. */
    save(user: DeepPartial<User>) {
        return rejectDuplicate(this.userRepo.save({ ...user, role: user.role ?? BLOGGER }), 'Email đã tồn tại');
    }

    async findAll(page = 1, limit = 10) {
        const skip = (page - 1) * limit;
      
        const [data, total] = await this.userRepo.findAndCount({
            skip,
            take: limit,
        });
        const items = data.map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            avatarUrl: user.avatarUrl,
            createdAt: user.createdAt,
            roleName: user.role?.name ?? null,
            status: user.status,
        }));
      
        return {
            items: items,
            total,
            page,
            limit,
        };
    }

    async findOne(id: number) {
        const user = await this.userRepo.findOne({
            where: { id: id },
            select: {
                id: true,
                name: true,
                avatarUrl: true,
                email: true
            }
        });
        if (!user) throw new NotFoundException('Không tìm thấy người dùng');
        return user;
    }

    async update(id: number, updateUserDto: UpdateUserDto) {
        await this.checkUserEsist(id);
        const emailOwner = await this.userRepo.findOne({ where: { email: updateUserDto.email } });
        if (emailOwner && emailOwner.id !== id) throw new ConflictException('Email đã tồn tại');

        const result = await rejectDuplicate(
            this.userRepo.update({ id }, { name: updateUserDto.username, email: updateUserDto.email }),
            'Email đã tồn tại',
        );

        if (!result.affected) {
            throw new BadGatewayException('Cập nhật thất bại')
        }
        return `Cập nhật thành công`;

    }

    async remove(id: number) {
        await this.checkUserEsist(id);
        const result = await rejectInUse(this.userRepo.delete({ id }), 'Không thể xóa người dùng đang có bài viết');
        if (!result.affected || result.affected === 0) {
            throw new BadGatewayException('Xóa thất bại')
        }
        return `Xóa thành công`;
    }
}
