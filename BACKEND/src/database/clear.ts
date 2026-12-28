import { DataSource } from 'typeorm';
import Redis from 'ioredis';

import { redisOptions } from 'src/config/connections';
import { readEnv } from 'src/config/env';

// Not "roles": a migration fills that one, and it runs only once.
const TABLES = ['blog_likes', 'comments', 'blogs', 'sessions', 'users', 'images', 'categories', 'tags'];

/** Deletes everything the app stores, in Postgres and in Redis. */
export async function clearDatabase(dataSource: DataSource): Promise<void> {
    const redis = new Redis(redisOptions(readEnv()));
    // Only the app's own keys, because the Redis server may be shared. `blog:*` holds likes from before `blog_likes`.
    const keys = (await Promise.all(['blog:*', 'ranking:*', 'throttle:*'].map((name) => redis.keys(name)))).flat();
    if (keys.length) await redis.del(...keys);
    await redis.quit();

    const tables = TABLES.map((table) => `"${table}"`).join(', ');
    await dataSource.query(`TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE`);
}
