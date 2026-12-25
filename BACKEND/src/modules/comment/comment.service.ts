import { Injectable, NotFoundException } from '@nestjs/common';
import { CommentDto } from './dto/comment.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Comment } from './entities/comment.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BlogService } from '../blog/blog.service';
import type { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';

@Injectable()
export class CommentService {
    constructor(
        @InjectRepository(Comment)
        private readonly commentRepo: Repository<Comment>,

        private readonly blogService: BlogService,
        private readonly userService: UserService,
    ) {}

    async create(dto: CreateCommentDto, userId: number): Promise<CommentDto> {
        const user = await this.userService.findOne(userId);
        await this.blogService.requirePublished(dto.blogId);
        const comment = await this.commentRepo.save({ content: dto.content, blogId: dto.blogId, userId });

        return {
            id: comment.id,
            content: comment.content,
            createdAt: comment.createdAt,
            user: { id: user.id, name: user.name },
        };
    }

    /* ================= READ ================= */
    async getCommentsByBlogId(blogId: number) {
        return this.commentRepo
            .createQueryBuilder('comment')
            .leftJoin('comment.user', 'user')
            .where('comment.blogId = :blogId', { blogId })
            .select([
                'comment.id',
                'comment.content',
                'comment.createdAt',
                'user.id',
                'user.name',
                'user.avatar',
            ])
            .orderBy('comment.createdAt', 'DESC')
            .getMany();
    }

    /* ================= UPDATE ================= */
    async update(id: number, dto: UpdateCommentDto, user: User) {
        const comment = await this.commentRepo.findOne({
        where: { id },
        });

        if (!comment) {
        throw new NotFoundException('Không tìm thấy comment');
        }

        if (comment.userId !== user.id) {
        throw new NotFoundException('Không thể cập nhật comment của người khác');
        }

        if (dto.content !== undefined) {
        comment.content = dto.content;
        }

        return this.commentRepo.save(comment);
    }

    /* ================= DELETE ================= */
    async remove(id: number, user: User) {
        const comment = await this.commentRepo.findOne({
        where: { id },
        });

        if (!comment) {
        throw new NotFoundException('không tìm thấy comment');
        }

        if (comment.userId !== user.id) {
        throw new NotFoundException('Không thể xóa comment của người khác');
        }

        return this.commentRepo.remove(comment);
    }
}
