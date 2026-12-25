import { DataSource } from 'typeorm';
import { Seeder } from 'typeorm-extension';

import { Blog } from 'src/modules/blog/entities/blog.entity';
import { BlogLike } from 'src/modules/reaction/entities/blog-like.entity';
import { User } from 'src/modules/user/entities/user.entity';

const MONTH = 30 * 24 * 60 * 60 * 1000;

/** Three to ten likes for each post, spread over the last month. */
export default class ReactionSeeder implements Seeder {
    async run(dataSource: DataSource): Promise<void> {
        const blogs = await dataSource.getRepository(Blog).find({ select: { id: true } });
        const users = await dataSource.getRepository(User).find({ select: { id: true } });

        const likes = blogs.flatMap((blog) => {
            const readers = [...users].sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 8));
            return readers.map((user) => ({
                blogId: blog.id,
                userId: user.id,
                createdAt: new Date(Date.now() - Math.random() * MONTH),
            }));
        });
        await dataSource.getRepository(BlogLike).insert(likes);
    }
}
