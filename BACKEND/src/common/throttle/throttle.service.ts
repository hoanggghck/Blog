import { HttpException, HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';

/** Counts in Redis, so that all servers share the numbers and a restart does not reset them. */
@Injectable()
export class ThrottleService {
    private readonly logger = new Logger(ThrottleService.name);

    constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {}

    /** Counts one more use of `key`. After `limit` uses it throws, until `minutes` have passed since the first one. */
    async count(key: string, limit: number, minutes: number) {
        const name = `throttle:${key}`;
        const replies = await this.ask((redis) =>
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
        await this.ask((redis) => redis.del(`throttle:${key}`));
    }

    /** Returns null when Redis cannot answer, because a broken counter must not keep everybody out. */
    private async ask<T>(command: (redis: Redis) => Promise<T>) {
        // Without a connection, a command would wait for the next one.
        if (this.redis.status !== 'ready') return null;
        try {
            return await command(this.redis);
        } catch (error) {
            // Only the stack: ioredis adds the command to the error, and that can contain an email.
            this.logger.error(error.stack);
            return null;
        }
    }
}
