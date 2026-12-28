import { Logger } from '@nestjs/common';
import Redis from 'ioredis';

const logger = new Logger('Redis');

/** Returns null when Redis cannot answer, because nothing in there is worth a failed request. */
export async function askRedis<T>(redis: Redis, command: (redis: Redis) => Promise<T>): Promise<T | null> {
    // Without a connection, a command would wait for the next one.
    if (redis.status !== 'ready') return null;
    try {
        return await command(redis);
    } catch (error) {
        // Only the stack: ioredis adds the command to the error, and that can contain an email.
        logger.error(error.stack);
        return null;
    }
}
