import { DataSource } from 'typeorm';
import Redis from 'ioredis';

const TABLES = ['comments', 'blogs', 'tokens', 'users', 'images', 'roles', 'categories', 'tags'];

/** Deletes everything the app stores, in Postgres and in Redis. */
export async function clearDatabase(dataSource: DataSource): Promise<void> {
    const redis = new Redis({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
    });
    // Only the app's own keys, because the Redis server may be shared.
    const keys = [...(await redis.keys('blog:*')), ...(await redis.keys('ranking:*'))];
    if (keys.length) await redis.del(...keys);
    await redis.quit();

    const tables = TABLES.map((table) => `"${table}"`).join(', ');
    await dataSource.query(`TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE`);
}
