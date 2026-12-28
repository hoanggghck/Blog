import { format } from 'util';

import type { Test } from 'supertest';

import { CategoryService } from 'src/modules/category/category.service';

import { Account, TestApp } from './setup/app';

const LONG = 'x'.repeat(256);

describe('input and errors', () => {
    let t: TestApp;
    let user: Account;
    let admin: Account;

    /** Every failed request answers with these three fields and nothing else. */
    const expectError = async (request: Test, status: number, code: string) => {
        const answer = await request;
        expect(answer.status).toBe(status);
        expect(answer.body).toEqual({
            code,
            message: expect.any(String),
            requestId: expect.stringMatching(/^[0-9a-f-]{36}$/),
        });
        return answer.body.message as string;
    };

    beforeAll(async () => {
        t = await TestApp.start();
        user = await t.register('user');
        admin = await t.registerAdmin('admin');
    });
    afterAll(() => t.stop());

    it.each([
        '/blog?page=0',
        '/blog?page=abc',
        '/blog?page=99999999999',
        '/blog?limit=0',
        '/blog?limit=51',
        '/blog?limit=1000000',
        '/blog?category_id=abc',
        '/blog?keyword=a&keyword=b',
        '/blog/abc',
        '/blog/0',
        '/blog/1.5',
        '/blog/99999999999',
        '/comment/blog/abc',
        '/comment/blog/1?limit=51',
        '/blogs/abc/reactions/count',
        '/blogs/hot/decade',
    ])('GET %s is a 400', async (path) => {
        await expectError(t.request('get', path), 400, 'BAD_REQUEST');
    });

    it.each(['/blog', '/blog?limit=50', '/blog?keyword=&category_id=', '/blog?category_id=0', '/blogs/1/reactions/count'])(
        'GET %s is a 200',
        async (path) => {
            expect((await t.request('get', path)).status).toBe(200);
        },
    );

    it('returns 12 posts, and at most 50', async () => {
        for (let i = 0; i < 13; i++) await t.post(user);
        const page = async (query: string) => (await t.request('get', `/blog${query}`)).body.result;
        expect(await page('')).toMatchObject({ page: 1, limit: 12, total: 13 });
        expect((await page('')).items).toHaveLength(12);
        expect((await page('?limit=50')).items).toHaveLength(13);
        expect((await page('?page=2')).items).toHaveLength(1);
        expect((await page('?page=3')).items).toEqual([]);
    });

    it.each([
        ['title', LONG],
        ['title', ''],
        ['slug', LONG],
        ['content', { html: 'x' }],
        ['categoryId', 'abc'],
        ['tagId', ''],
        ['status', 'x'],
        ['authorId', 1],
    ])('refuses a post with %s = %j', async (field, value) => {
        const post = { title: 'a', slug: 'a', content: 'a', categoryId: 1, tagId: 1, [field]: value };
        await expectError(t.request('post', '/blog', user.accessToken).send(post), 400, 'BAD_REQUEST');
    });

    it('refuses to empty a field of a post', async () => {
        const id = await t.post(admin);
        for (const field of ['title', 'slug', 'content', 'categoryId', 'tagId', 'status']) {
            await expectError(t.request('put', `/blog/${id}`, admin.accessToken).send({ [field]: null }), 400, 'BAD_REQUEST');
        }
    });

    it.each([
        { blogId: 'abc', content: 'a' },
        { blogId: 1.5, content: 'a' },
        { blogId: 1, content: { a: 1 } },
        { blogId: 1, content: ' \n ' },
        { blogId: 1, content: 'a'.repeat(2001) },
        { blogId: 1 },
    ])('refuses the comment %j', async (comment) => {
        await expectError(t.request('post', '/comment', user.accessToken).send(comment), 400, 'BAD_REQUEST');
    });

    it('names every wrong field, in Vietnamese', async () => {
        const message = await expectError(t.request('post', '/category', admin.accessToken).send({ name: LONG }), 400, 'BAD_REQUEST');
        expect(message).toBe('Dữ liệu không hợp lệ: Tên tối đa 100 ký tự; Slug không được để trống');
    });

    it('answers 409 when a row is a duplicate or still in use', async () => {
        await t.post(user, { slug: 'taken' });
        const again = { title: 'a', slug: 'taken', content: 'a', categoryId: 1, tagId: 1 };
        await expectError(t.request('post', '/blog', user.accessToken).send(again), 409, 'CONFLICT');
        await expectError(t.request('delete', '/category/1', admin.accessToken), 409, 'CONFLICT');
        await expectError(t.request('delete', '/tag/1', admin.accessToken), 409, 'CONFLICT');
        await expectError(t.request('delete', `/user/${user.id}`, admin.accessToken), 409, 'CONFLICT');
    });

    it('answers 404 for a row or an address that does not exist', async () => {
        await expectError(t.request('get', '/blog/999999'), 404, 'NOT_FOUND');
        await expectError(t.request('get', '/nowhere'), 404, 'NOT_FOUND');
    });

    it('answers only known origins, and requests without one', async () => {
        await expectError(t.request('get', '/category').set('Origin', 'http://evil.test'), 403, 'FORBIDDEN');
        expect((await t.request('get', '/category').unset('Origin')).status).toBe(200);
    });

    it('answers in the same shape when a body cannot be read', async () => {
        const send = (body: string) => t.request('post', '/login').type('json').send(body);
        await expectError(send('{"email":'), 400, 'BAD_REQUEST');
        await expectError(send(JSON.stringify({ email: 'x'.repeat(200_000) })), 413, 'PAYLOAD_TOO_LARGE');
        await expectError(t.request('post', '/images/upload', user.accessToken).field('a', 'b'), 400, 'BAD_REQUEST');
    });

    it('does not tell the caller why the server failed', async () => {
        jest.spyOn(t.app.get(CategoryService), 'findAll').mockRejectedValueOnce(new Error('the reason'));
        const message = await expectError(t.request('get', '/category'), 500, 'INTERNAL_SERVER_ERROR');
        expect(message).not.toContain('the reason');
    });

    it('keeps the Redis password out of the log', () => {
        const log = jest.spyOn(console, 'error').mockImplementation();
        const command = { name: 'auth', args: ['the password'] };
        t.redis.emit('error', Object.assign(new Error('WRONGPASS'), { command }));
        const printed = format(...log.mock.calls[0]);
        log.mockRestore();

        expect(printed).toContain('WRONGPASS');
        expect(printed).not.toContain('the password');
    });
});
