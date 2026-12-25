import { Logger } from '@nestjs/common';
import Redis from 'ioredis';

import { redisOptions } from 'src/config/connections';
import { readEnv } from 'src/config/env';
import dataSource from './data-source';

/** Moves likes from Redis, where they were kept before, to Postgres. Needed once per database, safe to repeat. */
async function importLikes() {
    await dataSource.initialize();
    const redis = new Redis(redisOptions(readEnv()));
    const keys = await redis.keys('blog:*:reactions');
    let imported = 0;

    for (const key of keys) {
        const blogId = Number(key.split(':')[1]);
        const userIds = (await redis.smembers(key)).map(Number);
        // Redis did not store when somebody liked a post. The date of the post keeps old likes out of the lists of new ones.
        const rows: unknown[] = await dataSource.query(
            `INSERT INTO "blog_likes" ("blogId", "userId", "createdAt")
             SELECT "blogs"."id", "users"."id", "blogs"."createdAt" FROM "blogs" CROSS JOIN "users"
             WHERE "blogs"."id" = $1 AND "users"."id" = ANY($2)
             ON CONFLICT DO NOTHING RETURNING "userId"`,
            [blogId, userIds],
        );
        imported += rows.length;
        // Otherwise a second run would bring back likes that people have taken back since the first one.
        await redis.del(key);
    }

    // The old lists of popular posts. The new ones are made from the table.
    const rankings = await redis.keys('ranking:*');
    if (rankings.length) await redis.del(rankings);

    await redis.quit();
    await dataSource.destroy();
    Logger.log(`${imported} likes of ${keys.length} posts imported.`, 'ImportLikes');
}

importLikes().catch((error) => {
    Logger.error(error.message, error.stack, 'ImportLikes');
    process.exit(1);
});
