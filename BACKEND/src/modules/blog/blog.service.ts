import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { BlogQueryDto } from './dto/blog-query.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Blog } from './entities/blog.entity';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { BlogStatus } from './enums/blog-status.enum';
import { CategoryService } from '../category/category.service';
import { ImageService } from '../image/image.service';
import { TagService } from '../tag/tag.service';
import { BlogDto } from './dto/blog.dto';
import { COLOR_PALETTE } from 'src/common/constant/color';
import { ROLES } from 'src/common/constant/role';
import { PageQueryDto } from 'src/common/dto/page-query.dto';
import { rejectDuplicate } from 'src/common/exceptions/db-conflict';
import { Env, envConfig } from 'src/config/env';
import { sanitizePostHtml } from 'src/utils/sanitize-post';
import { UserService } from '../user/user.service';

@Injectable()
export class BlogService {
    constructor(
        @InjectRepository(Blog)
        private readonly blogRepo: Repository<Blog>,

        private readonly categoryService: CategoryService,
        private readonly tagService: TagService,
        private readonly imageService: ImageService,
        private readonly userService: UserService,

        @Inject(envConfig.KEY)
        private readonly env: Env,
    ) {}

    private mapBlogEntityToDto(blog: Blog): BlogDto {
        return {
            id: blog.id,
            slug: blog.slug,
            title: blog.title,
            content: blog.content,
            author: { id: blog.author.id, name: blog.author.name },
            tag: { id: blog.tag.id, name: blog.tag.name },
            category: { id: blog.category.id, name: blog.category.name },
            createdAt: blog.createdAt.toString(),
            // An uploaded cover is stored as a path on this server, so its address follows BACKEND_URL.
            thumbnailUrl: blog.thumbnail?.startsWith('/') ? `${this.env.BACKEND_URL}${blog.thumbnail}` : (blog.thumbnail ?? ''),
        };
    }

    /** Loads a post for a change. Only the author or an admin may change it. */
    private async findEditable(id: number, userId: number): Promise<Blog> {
        const blog = await this.blogRepo.findOne({ where: { id } });
        if (!blog) throw new NotFoundException('Không tìm thấy blog');
        if (blog.authorId !== userId && !(await this.userService.hasRole(userId, ROLES.ADMIN))) {
            throw new ForbiddenException('Bạn không có quyền thay đổi bài viết này');
        }
        return blog;
    }

    /** For what belongs to a post, such as a comment. Throws unless visitors can see the post. */
    async requirePublished(id: number) {
        const isPublished = await this.blogRepo.existsBy({ id, status: BlogStatus.PUBLISHED });
        if (!isPublished) throw new NotFoundException('Không tìm thấy blog');
    }

    async create(dto: CreateBlogDto, authorId: number, file?: Express.Multer.File) {
        await this.tagService.findOne(dto.tagId);
        await this.categoryService.findOne(dto.categoryId);
        await this.userService.findOne(authorId);

        const blog = this.blogRepo.create({
            ...dto,
            content: sanitizePostHtml(dto.content),
            authorId,
            thumbnail: file && (await this.imageService.uploadImage(file, authorId)).url,
            status: dto.status ?? BlogStatus.DRAFT,
        });
        await rejectDuplicate(this.blogRepo.save(blog), 'Slug đã tồn tại');
        return {
            id: blog.id
        }
    }

    /** Public list: published posts only. */
    async findAll({ page, limit, keyword, category_id }: BlogQueryDto) {
        const skip = (page - 1) * limit;
        const where: FindOptionsWhere<Blog> = { status: BlogStatus.PUBLISHED };
        if (keyword?.trim()) where.title = ILike(`%${keyword.trim()}%`);
        if (category_id) where.categoryId = category_id;

        const [blogs, total] = await this.blogRepo.findAndCount({
            where,
            relations: ['author', 'tag', 'category'],
            order: { createdAt: 'DESC' },
            skip,
            take: limit,
        });
        return {
            items: blogs.map((blog) => this.mapBlogEntityToDto(blog)),
            page: Number(page),
            total,
            limit: Number(limit)
        };
    }

    /** Posts in every status: all of them for an admin, only their own for anyone else. */
    async findAllFull(userId: number, { page, limit }: PageQueryDto) {
        const skip = (page - 1) * limit;
        const isAdmin = await this.userService.hasRole(userId, ROLES.ADMIN);

        const [blogs, total] = await this.blogRepo.findAndCount({
            where: isAdmin ? {} : { authorId: userId },
            order: { createdAt: 'DESC' },
            relations: ['author', 'tag', 'category'],
            skip,
            take: limit,
        });
        return {
            items: blogs.map((blog) => this.mapBlogEntityToDto(blog)),
            page: Number(page),
            total,
            limit: Number(limit)
        };
    }
    
    /** Public detail: published posts only. */
    async findOne(id: number): Promise<BlogDto> {
        const blog = await this.blogRepo.findOne({
            where: { id, status: BlogStatus.PUBLISHED },
            relations: ['author', 'tag', 'category'],
        });
        if (!blog) throw new NotFoundException('Không tìm thấy blog');
        return this.mapBlogEntityToDto(blog);
    }

    async update(id: number, dto: UpdateBlogDto, userId: number, file?: Express.Multer.File) {
        const blog = await this.findEditable(id, userId);
        const { content, ...fields } = dto;

        if (dto.tagId) await this.tagService.findOne(dto.tagId);
        if (dto.categoryId) await this.categoryService.findOne(dto.categoryId);

        if (file) blog.thumbnail = (await this.imageService.uploadImage(file, userId)).url;
        if (content) blog.content = sanitizePostHtml(content);
        Object.assign(blog, fields);
        await rejectDuplicate(this.blogRepo.save(blog), 'Slug đã tồn tại');
        return { id: blog.id };
    }

    async remove(id: number, userId: number) {
        const blog = await this.findEditable(id, userId);
        await this.blogRepo.remove(blog);
        return { success: true };
    }

    async countPostsByCategory() {
        const result = await this.blogRepo
            .createQueryBuilder('blog')
            .innerJoin('blog.category', 'category')
            .where('blog.status = :status', { status: BlogStatus.PUBLISHED })
            .select('category.name', 'name')
            .addSelect('category.description', 'description')
            .addSelect('category.id', 'id')
            .addSelect('COUNT(blog.id)', 'count')
            .groupBy('category.id')
            .addGroupBy('category.name')
            .addGroupBy('category.description')
            .getRawMany();
        
        return result.map((row, index) => ({
            id: row.id,
            name: row.name,
            description: row.description,
            count: Number(row.count),
            color: COLOR_PALETTE[index % COLOR_PALETTE.length],
        }));
    }
}
