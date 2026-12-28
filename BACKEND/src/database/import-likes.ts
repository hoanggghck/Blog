import { Logger } from '@nestjs/common';
import Redis from 'ioredis';

import { isId } from 'src/common/validation/id';
import { redisOptions } from 'src/config/connections';
import { readEnv } from 'src/config/env';
import { connectBesideServer } from './data-source';

/**
 * Moves likes from Redis, where they were kept before, to Postgres. Needed once per database, safe to repeat.
 * Likes of a post or a user that this database does not have stay in Redis.
 */
async function importLikes() {
    const dataSource = await connectBesideServer();
    const redis = new Redis(redisOptions(readEnv()));
    let imported = 0;

    for (const key of await redis.keys('blog:*:reactions')) {
        const blogId = Number(key.split(':')[1]);
        // The first version took any text in the address for the id of a post.
        if (!isId(blogId)) continue;

        const userIds = (await redis.smembers(key)).map(Number).filter(isId);
        // Redis did not store when somebody liked a post. The date of the post keeps old likes out of the lists of new ones.
        // The update changes nothing, but it makes Postgres return the likes that are in the table already, too.
        const moved: { userId: number }[] = await dataSource.query(
            `INSERT INTO "blog_likes" ("blogId", "userId", "createdAt")
             SELECT "blogs"."id", "users"."id", "blogs"."createdAt" FROM "blogs" CROSS JOIN "users"
             WHERE "blogs"."id" = $1 AND "users"."id" = ANY($2)
             ON CONFLICT ("blogId", "userId") DO UPDATE SET "blogId" = EXCLUDED."blogId" RETURNING "userId"`,
            [blogId, userIds],
        );
        // Otherwise a second run would bring back likes that people have taken back since the first one.
        if (moved.length) await redis.srem(key, ...moved.map(({ userId }) => userId));
        imported += moved.length;
    }

    // The old lists of popular posts. The new ones are made from the table.
    const rankings = await redis.keys('ranking:*');
    if (rankings.length) await redis.del(rankings);

    const left = (await redis.keys('blog:*:reactions')).length;
    await redis.quit();
    await dataSource.destroy();
    Logger.log(`${imported} likes imported.`, 'ImportLikes');
    if (left) Logger.warn(`${left} posts have likes left in Redis, because the post or the user does not exist here.`, 'ImportLikes');
}

importLikes().catch((error) => {
    Logger.error(error.message, error.stack, 'ImportLikes');
    process.exit(1);
});
