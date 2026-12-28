import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';

import { askRedis } from '../redis/ask-redis';

/**
 * Counts in Redis, so that all servers share the numbers and a restart does not reset them. While Redis is down it counts
 * nothing, because a broken counter must not keep everybody out.
 */
@Injectable()
export class ThrottleService {
    constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {}

    /** Counts one more use of `key`. After `limit` uses it throws, until `minutes` have passed since the first one. */
    async count(key: string, limit: number, minutes: number) {
        const name = `throttle:${key}`;
        const replies = await askRedis(this.redis, (redis) =>
            redis.multi().set(name, 0, 'EX', minutes * 60, 'NX').incr(name).ttl(name).exec(),
        );
        const [, uses, seconds] = (replies ?? []).map(([, value]) => Number(value));
        if (uses > limit) {
            throw new HttpException(
                `Bạn đã thao tác quá nhiều lần, vui lòng thử lại sau ${Math.ceil(seconds / 60)} phút`,
                HttpStatus.TOO_MANY_REQUESTS,
            );
        }
    }

    async forget(key: string) {
        await askRedis(this.redis, (redis) => redis.del(`throttle:${key}`));
    }
}
