import { Logger } from '@nestjs/common';

import { Blog } from 'src/modules/blog/entities/blog.entity';
import { sanitizePostHtml } from 'src/utils/sanitize-post';
import { connectBesideServer } from './data-source';

/** Cleans posts that were saved before the API sanitized them. Needed once per database, safe to repeat. */
async function sanitizePosts() {
    const dataSource = await connectBesideServer();
    const blogRepo = dataSource.getRepository(Blog);
    const posts = await blogRepo.find({ select: { id: true, content: true } });
    let cleaned = 0;

    for (const { id, content } of posts) {
        const safe = sanitizePostHtml(content);
        if (safe === content) continue;
        await blogRepo.update({ id }, { content: safe });
        cleaned++;
    }

    await dataSource.destroy();
    Logger.log(`${cleaned} of ${posts.length} posts changed.`, 'SanitizePosts');
}

sanitizePosts().catch((error) => {
    Logger.error(error.message, error.stack, 'SanitizePosts');
    process.exit(1);
});
