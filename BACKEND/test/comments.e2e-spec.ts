import { Comment } from 'src/modules/comment/entities/comment.entity';
import { User } from 'src/modules/user/entities/user.entity';

import { Account, TestApp } from './setup/app';

describe('comments', () => {
    let t: TestApp;
    let author: Account;
    let reader: Account;

    const list = async (blogId: number, query = '') => {
        const { status, body } = await t.request('get', `/comment/blog/${blogId}${query}`);
        expect(status).toBe(200);
        return body.result;
    };
    const write = (blogId: number, content: string) =>
        t.request('post', '/comment', reader.accessToken).send({ blogId, content });

    beforeAll(async () => {
        t = await TestApp.start();
        [author, reader] = [await t.register('author'), await t.register('reader')];
    });
    afterAll(() => t.stop());

    it('come in pages with the newest first, and each on one page only', async () => {
        const blogId = await t.post(author);
        const comments = Array.from({ length: 5 }, (_, i) => ({ blogId, userId: reader.id, content: `comment ${i}` }));
        const ids = (await t.db.getRepository(Comment).save(comments)).map(({ id }) => id).reverse();
        // Written at the same moment, and stored in another order than their ids.
        for (const i of [2, 0, 4, 1, 3]) await t.db.query(`UPDATE "comments" SET "createdAt" = '2026-01-01' WHERE "id" = $1`, [ids[i]]);

        const pages = [await list(blogId, '?limit=2'), await list(blogId, '?limit=2&page=2'), await list(blogId, '?limit=2&page=3')];
        expect(pages.map(({ items }) => items.map(({ id }) => id))).toEqual([ids.slice(0, 2), ids.slice(2, 4), ids.slice(4)]);
        expect(pages[1]).toMatchObject({ page: 2, limit: 2, total: 5 });
    });

    it('show who wrote them, with the picture', async () => {
        const avatarUrl = 'https://lh3.googleusercontent.com/a/x';
        await t.db.getRepository(User).update(reader.id, { avatarUrl });
        const blogId = await t.post(author);

        const written = (await write(blogId, '  hello  ')).body.result;
        const expected = {
            id: expect.any(Number),
            content: 'hello',
            createdAt: expect.any(String),
            user: { id: reader.id, name: 'reader', avatarUrl },
        };
        expect(written).toEqual(expected);
        expect((await list(blogId)).items).toEqual([expected]);
    });

    it('can be changed and deleted', async () => {
        const blogId = await t.post(author);
        const { id } = (await write(blogId, 'first')).body.result;

        const changed = await t.request('patch', `/comment/${id}`, reader.accessToken).send({ content: 'second' });
        expect(changed.body.result).toMatchObject({ id, content: 'second', user: { id: reader.id } });
        expect((await list(blogId)).items).toEqual([changed.body.result]);

        expect((await t.request('delete', `/comment/${id}`, reader.accessToken)).status).toBe(200);
        expect((await list(blogId)).total).toBe(0);
        expect((await t.request('delete', `/comment/${id}`, reader.accessToken)).status).toBe(404);
    });

    it('belong to a post that visitors can see', async () => {
        const draft = await t.post(author, { status: 'draft' });
        for (const blogId of [draft, 999_999]) {
            expect((await write(blogId, 'x')).status).toBe(404);
            expect((await t.request('get', `/comment/blog/${blogId}`)).status).toBe(404);
        }
    });
});
