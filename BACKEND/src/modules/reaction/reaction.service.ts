import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import Redis from 'ioredis';
import { Repository } from 'typeorm';

import { rejectMissing } from 'src/common/exceptions/db-conflict';
import { askRedis } from 'src/common/redis/ask-redis';
import { BlogService } from '../blog/blog.service';
import { BlogStatus } from '../blog/enums/blog-status.enum';
import { BlogLike } from './entities/blog-like.entity';
import { Period } from './enums/period.enum';

const RANKING_LENGTH = 10;
const RANKING_SECONDS = 5 * 60;

@Injectable()
export class ReactionService {
    constructor(
        @InjectRepository(BlogLike)
        private readonly likes: Repository<BlogLike>,

        @Inject('REDIS_CLIENT')
        private readonly redis: Redis,

        private readonly blogService: BlogService,
    ) {}

    /** To like a post twice is the same as once. */
    async addReaction(blogId: number, userId: number) {
        await this.blogService.requirePublished(blogId);
        await rejectMissing(
            this.likes.createQueryBuilder().insert().values({ blogId, userId }).orIgnore().execute(),
            'Không tìm thấy bài viết hoặc người dùng',
        );
        return { blogId, userId, reacted: true };
    }

    async removeReaction(blogId: number, userId: number) {
        await this.likes.delete({ blogId, userId });
        return { blogId, userId, reacted: false };
    }

    countReactions(blogId: number) {
        return this.likes.countBy({ blogId });
    }

    hasReacted(blogId: number, userId: number) {
        return this.likes.existsBy({ blogId, userId });
    }

    /** The posts with the most likes, or with the most likes given within the last day, week, month or year. */
    async getRanking(period?: Period) {
        const key = `ranking:${period ?? 'popular'}`;
        const cached = await askRedis(this.redis, (redis) => redis.get(key));
        const ids: number[] = cached ? JSON.parse(cached) : await this.findMostLiked(period);
        if (!cached) await askRedis(this.redis, (redis) => redis.set(key, JSON.stringify(ids), 'EX', RANKING_SECONDS));

        // Redis keeps only the ids, so a post that visitors may no longer see is gone at once.
        return this.blogService.findPublished(ids);
    }

    private async findMostLiked(period?: Period) {
        const query = this.likes
            .createQueryBuilder('blogLike')
            .innerJoin('blogLike.blog', 'blog', 'blog.status = :status', { status: BlogStatus.PUBLISHED })
            .select('blogLike.blogId', 'id')
            .groupBy('blogLike.blogId')
            .orderBy('COUNT(*)', 'DESC')
            .addOrderBy('blogLike.blogId', 'DESC')
            .limit(RANKING_LENGTH);
        if (period) query.where('blogLike.createdAt > now() - CAST(:length AS interval)', { length: `1 ${period}` });
        return (await query.getRawMany<{ id: number }>()).map(({ id }) => id);
    }
}
