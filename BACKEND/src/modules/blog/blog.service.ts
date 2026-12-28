import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { BlogQueryDto } from './dto/blog-query.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Blog } from './entities/blog.entity';
import { FindOptionsWhere, ILike, In, Repository } from 'typeorm';
import { BlogStatus } from './enums/blog-status.enum';
import { CategoryService } from '../category/category.service';
import { ImageService } from '../image/image.service';
import { TagService } from '../tag/tag.service';
import { BlogDto, BlogListDto, BlogSummaryDto } from './dto/blog.dto';
import { COLOR_PALETTE } from 'src/common/constant/color';
import { ROLES } from 'src/common/constant/role';
import { PageQueryDto } from 'src/common/dto/page-query.dto';
import { rejectDuplicate } from 'src/common/exceptions/db-conflict';
import { Env, envConfig } from 'src/config/env';
import { EXCERPT_SOURCE, excerptOf } from 'src/utils/excerpt';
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

    private toSummary(blog: Blog, content: string): BlogSummaryDto {
        return {
            id: blog.id,
            slug: blog.slug,
            title: blog.title,
            excerpt: excerptOf(content),
            author: { id: blog.author.id, name: blog.author.name, avatarUrl: blog.author.avatarUrl },
            tag: { id: blog.tag.id, name: blog.tag.name },
            category: { id: blog.category.id, name: blog.category.name },
            createdAt: blog.createdAt.toString(),
            // An uploaded cover is stored as a path on this server, so its address follows BACKEND_URL.
            thumbnailUrl: blog.thumbnail?.startsWith('/') ? `${this.env.BACKEND_URL}${blog.thumbnail}` : (blog.thumbnail ?? ''),
        };
    }

    /** Reads what people see of a post, except for its text. */
    private selectShown() {
        return this.blogRepo
            .createQueryBuilder('blog')
            .innerJoin('blog.author', 'author')
            .innerJoin('blog.tag', 'tag')
            .innerJoin('blog.category', 'category')
            .select(['blog.id', 'blog.slug', 'blog.title', 'blog.thumbnail', 'blog.createdAt'])
            .addSelect(['author.id', 'author.name', 'author.avatarUrl', 'tag.id', 'tag.name', 'category.id', 'category.name']);
    }

    private async findSummaries(where: FindOptionsWhere<Blog>): Promise<BlogSummaryDto[]> {
        const { entities, raw } = await this.selectShown()
            .addSelect(`LEFT(blog.content, ${EXCERPT_SOURCE})`, 'start')
            .where(where)
            .orderBy({ 'blog.createdAt': 'DESC', 'blog.id': 'DESC' })
            .getRawAndEntities<{ start: string }>();
        return entities.map((blog, i) => this.toSummary(blog, raw[i].start));
    }

    private async findPage(where: FindOptionsWhere<Blog>, { page, limit }: PageQueryDto): Promise<BlogListDto> {
        // Finds the ids first. With the joins, Postgres would read every matching post to count them.
        const [found, total] = await this.blogRepo.findAndCount({
            select: { id: true },
            where,
            order: { createdAt: 'DESC', id: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });
        const items = await this.findSummaries({ ...where, id: In(found.map(({ id }) => id)) });
        return { items, page, total, limit };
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
    findAll({ keyword, category_id, ...paging }: BlogQueryDto) {
        const where: FindOptionsWhere<Blog> = { status: BlogStatus.PUBLISHED };
        if (keyword?.trim()) where.title = ILike(`%${keyword.trim()}%`);
        if (category_id) where.categoryId = category_id;

        return this.findPage(where, paging);
    }

    /** The published ones among these posts, in the given order. */
    async findPublished(ids: number[]) {
        const posts = await this.findSummaries({ id: In(ids), status: BlogStatus.PUBLISHED });
        return ids.flatMap((id) => posts.find((post) => post.id === id) ?? []);
    }

    /** Posts in every status: all of them for an admin, only their own for anyone else. */
    async findAllFull(userId: number, paging: PageQueryDto) {
        const isAdmin = await this.userService.hasRole(userId, ROLES.ADMIN);
        return this.findPage(isAdmin ? {} : { authorId: userId }, paging);
    }

    /** Public detail: published posts only. */
    async findOne(id: number): Promise<BlogDto> {
        const blog = await this.selectShown()
            .addSelect('blog.content')
            .where({ id, status: BlogStatus.PUBLISHED })
            .getOne();
        if (!blog) throw new NotFoundException('Không tìm thấy blog');
        return { ...this.toSummary(blog, blog.content), content: blog.content };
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
