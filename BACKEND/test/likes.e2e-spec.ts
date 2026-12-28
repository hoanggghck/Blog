import { Category } from 'src/modules/category/entities/category.entity';
import { BlogLike } from 'src/modules/reaction/entities/blog-like.entity';

import { Account, TestApp } from './setup/app';

describe('likes', () => {
    let t: TestApp;
    let author: Account;
    let ann: Account;
    let bob: Account;

    const like = (blogId: number, { accessToken }: Account) => t.request('post', `/blogs/${blogId}/reactions`, accessToken);
    const unlike = (blogId: number, { accessToken }: Account) =>
        t.request('delete', `/blogs/${blogId}/reactions`, accessToken);
    const count = async (blogId: number) => (await t.request('get', `/blogs/${blogId}/reactions/count`)).body.result;
    const likes = async (blogId: number, { accessToken }: Account) =>
        (await t.request('get', `/blogs/${blogId}/reactions/has-reaction`, accessToken)).body.result;
    /** The ids in the list `popular` or `hot/<period>`. */
    const ranking = async (list: string) => {
        const { status, body } = await t.request('get', `/blogs/${list}`);
        expect(status).toBe(200);
        return body.result.map((post) => post.id);
    };
    const forgetRankings = () => t.redis.del('ranking:popular', 'ranking:day', 'ranking:week');

    beforeAll(async () => {
        t = await TestApp.start();
        [author, ann, bob] = [await t.register('author'), await t.register('ann'), await t.register('bob')];
    });
    beforeEach(async () => {
        await t.db.getRepository(BlogLike).deleteAll();
        await forgetRankings();
    });
    afterEach(() => jest.restoreAllMocks());
    afterAll(() => t.stop());

    it('counts one like for each user, and forgets one that is taken back', async () => {
        const id = await t.post(author);
        const answers = await Promise.all([like(id, ann), like(id, ann), like(id, bob)]);
        expect(answers.map(({ status }) => status)).toEqual([201, 201, 201]);
        expect([await count(id), await likes(id, ann), await likes(id, bob), await likes(id, author)]).toEqual([2, true, true, false]);

        await unlike(id, ann);
        expect((await unlike(id, ann)).status).toBe(200);
        expect([await count(id), await likes(id, ann), await likes(id, bob)]).toEqual([1, false, true]);
    });

    it('needs a post that visitors can see, and a user that exists', async () => {
        const draft = await t.post(author, { status: 'draft' });
        const gone = { ...ann, accessToken: t.sign({ sub: 999_999, typ: 'access' }) };
        const statuses = [await like(draft, author), await like(999_999, ann), await like(await t.post(author), gone)];
        expect(statuses.map(({ status }) => status)).toEqual([404, 404, 404]);
    });

    it('goes away with its post', async () => {
        const id = await t.post(author);
        await like(id, ann);
        expect((await t.request('delete', `/blog/${id}`, author.accessToken)).status).toBe(200);
        expect(await count(id)).toBe(0);
    });

    it('ranks posts by their likes, of all time or of a period', async () => {
        const [first, second, unliked] = [await t.post(author), await t.post(author), await t.post(author)];
        for (const user of [ann, bob]) await like(first, user);
        await like(second, ann);
        await like(unliked, ann);
        await unlike(unliked, ann);
        await t.db.query(`UPDATE "blog_likes" SET "createdAt" = now() - interval '3 days' WHERE "blogId" = $1`, [first]);

        expect(await ranking('popular')).toEqual([first, second]);
        expect(await ranking('hot/week')).toEqual([first, second]);
        expect(await ranking('hot/day')).toEqual([second]);
    });

    it('remembers a ranking, but never shows a post that is no longer public', async () => {
        const [first, second] = [await t.post(author), await t.post(author)];
        await like(first, ann);
        expect(await ranking('popular')).toEqual([first]);

        await like(second, ann);
        expect(await ranking('popular')).toEqual([first]);
        expect(await t.redis.ttl('ranking:popular')).toBeGreaterThan(0);
        await t.request('put', `/blog/${first}`, author.accessToken).send({ status: 'archived' });
        expect(await ranking('popular')).toEqual([]);

        await forgetRankings();
        expect(await ranking('popular')).toEqual([second]);
    });

    it('has room for ten posts that visitors can see', async () => {
        const { id: categoryId } = await t.db.getRepository(Category).save({ name: 'Ranked', slug: 'ranked' });
        await t.db.query(
            `INSERT INTO "blogs" ("title", "slug", "content", "authorId", "categoryId", "tagId", "status")
             SELECT 'x', 'ranked-' || n, 'x', $1, $2, 1, CASE WHEN n > 11 THEN 'archived' ELSE 'published' END::"blogs_status_enum"
             FROM generate_series(1, 22) n`,
            [author.id, categoryId],
        );
        await t.db.query(
            `INSERT INTO "blog_likes" ("blogId", "userId") SELECT "id", $1 FROM "blogs" WHERE "categoryId" = $2`,
            [ann.id, categoryId],
        );
        expect(await ranking('popular')).toHaveLength(10);
    });

    it('ranks without Redis as well', async () => {
        const id = await t.post(author);
        await like(id, ann);
        jest.replaceProperty(t.redis, 'status', 'reconnecting');
        expect(await ranking('popular')).toEqual([id]);
    });
});
