import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ROLES } from 'src/common/constant/role';
import { PageQueryDto } from 'src/common/dto/page-query.dto';
import { BlogService } from '../blog/blog.service';
import { UserService } from '../user/user.service';
import { CommentDto, CommentListDto } from './dto/comment.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Comment } from './entities/comment.entity';

@Injectable()
export class CommentService {
    constructor(
        @InjectRepository(Comment)
        private readonly commentRepo: Repository<Comment>,

        private readonly blogService: BlogService,
        private readonly userService: UserService,
    ) {}

    private toDto({ id, content, createdAt, user }: Comment): CommentDto {
        return { id, content, createdAt, user: { id: user.id, name: user.name, avatarUrl: user.avatarUrl } };
    }

    private async findOne(id: number): Promise<Comment> {
        const comment = await this.commentRepo.findOne({ where: { id }, relations: { user: true } });
        if (!comment) throw new NotFoundException('Không tìm thấy bình luận');
        return comment;
    }

    async create({ content, blogId }: CreateCommentDto, userId: number): Promise<CommentDto> {
        const user = await this.userService.findOne(userId);
        await this.blogService.requirePublished(blogId);
        const comment = await this.commentRepo.save({ content, blogId, userId });
        return this.toDto({ ...comment, user });
    }

    /** Newest first. */
    async findByBlog(blogId: number, { page, limit }: PageQueryDto): Promise<CommentListDto> {
        await this.blogService.requirePublished(blogId);
        const [comments, total] = await this.commentRepo
            .createQueryBuilder('comment')
            .innerJoin('comment.user', 'user')
            .select(['comment.id', 'comment.content', 'comment.createdAt', 'user.id', 'user.name', 'user.avatarUrl'])
            .where({ blogId })
            .orderBy({ 'comment.createdAt': 'DESC', 'comment.id': 'DESC' })
            .offset((page - 1) * limit)
            .limit(limit)
            .getManyAndCount();
        return { items: comments.map((comment) => this.toDto(comment)), page, total, limit };
    }

    /** Only for the author. An admin can delete a comment, but not change what somebody said. */
    async update(id: number, { content }: UpdateCommentDto, userId: number): Promise<CommentDto> {
        const comment = await this.findOne(id);
        if (comment.userId !== userId) throw new ForbiddenException('Bạn không có quyền sửa bình luận này');

        await this.commentRepo.update({ id }, { content });
        return this.toDto({ ...comment, content });
    }

    /** The author can delete a comment, and so can an admin. */
    async remove(id: number, userId: number) {
        const comment = await this.findOne(id);
        if (comment.userId !== userId && !(await this.userService.hasRole(userId, ROLES.ADMIN))) {
            throw new ForbiddenException('Bạn không có quyền xóa bình luận này');
        }

        await this.commentRepo.delete({ id });
        return { success: true };
    }
}
