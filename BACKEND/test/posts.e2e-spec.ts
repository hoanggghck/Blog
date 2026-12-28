import { Blog } from 'src/modules/blog/entities/blog.entity';
import { Category } from 'src/modules/category/entities/category.entity';
import { Tag } from 'src/modules/tag/entities/tag.entity';

import { Account, picture, TestApp } from './setup/app';

const ATTACK =
    '<p onclick="x()">Hi <strong>there</strong></p><script>alert(1)</script><img src=x onerror="alert(2)">' +
    '<a href="javascript:alert(3)">bad</a><iframe src="https://evil.test"></iframe><p style="position:fixed">end</p>';
const CLEANED =
    '<p>Hi <strong>there</strong></p><a rel="noopener noreferrer nofollow">bad</a><p>end</p>';
// What the editor in the frontend produces.
const WRITTEN =
    '<h1>Tiêu đề</h1><p><strong>đậm</strong> <em>nghiêng</em> <u>gạch</u> <s>bỏ</s></p><ol start="3"><li><p>ba</p></li></ol>' +
    '<blockquote><p>trích</p></blockquote><pre><code class="language-js">a &lt; b</code></pre><hr />';

describe('posts', () => {
    let t: TestApp;
    let author: Account;

    const stored = (id: number) => t.db.getRepository(Blog).findOneByOrFail({ id });
    const change = (id: number, fields: object) => t.request('put', `/blog/${id}`, author.accessToken).send(fields);

    beforeAll(async () => {
        t = await TestApp.start();
        author = await t.register('author');
    });
    afterAll(() => t.stop());

    it('removes code from the content, when a post is created and when it is changed', async () => {
        const id = await t.post(author, { content: ATTACK });
        expect((await stored(id)).content).toBe(CLEANED);

        await change(id, { content: WRITTEN });
        await change(id, { content: ATTACK });
        expect((await stored(id)).content).toBe(CLEANED);
    });

    it('stores what the editor produces unchanged', async () => {
        expect((await stored(await t.post(author, { content: WRITTEN }))).content).toBe(WRITTEN);
    });

    it('lists the first words of a post as text, and not the post itself', async () => {
        const title = 'In a list';
        const id = await t.post(author, { title, content: '<h1>Tiêu đề</h1><p>a &amp; <strong>b</strong>c &lt;p&gt;</p>' });
        const [{ slug, createdAt, ...item }] = (await t.request('get', '/blog?limit=1')).body.result.items;
        expect(item).toEqual({
            id,
            title,
            excerpt: 'Tiêu đề a & bc <p>',
            author: { id: author.id, name: 'author', avatarUrl: null },
            tag: { id: 1, name: 'nestjs' },
            category: { id: 1, name: 'Backend' },
            thumbnailUrl: '',
        });

        const long = await t.post(author, { content: `<p>${'từng chữ '.repeat(1000)}</p>` });
        const { excerpt, content } = (await t.request('get', `/blog/${long}`)).body.result;
        expect(excerpt).toBe(`${'từng chữ '.repeat(22).trim()}…`);
        expect(content).toHaveLength(9007);

        // Mostly an address, so the part of the post that a list reads ends inside the last word.
        const link = `<a href="https://example.com/${'x'.repeat(1800)}">đầu tiên</a>`;
        await t.post(author, { content: `<p>${link} ${'y'.repeat(300)}</p>` });
        expect((await t.request('get', '/blog?limit=1')).body.result.items[0].excerpt).toBe('đầu tiên…');

        // As the editor wrote a pasted text before the API cleaned posts.
        await t.db.query(`UPDATE "blogs" SET "content" = '<p>a&nbsp;b</p>' WHERE "id" = $1`, [long]);
        expect((await t.request('get', `/blog/${long}`)).body.result.excerpt).toBe('a b');
    });

    it('shows each post on one page only, also when several are equally new', async () => {
        const { id: categoryId } = await t.db.getRepository(Category).save({ name: 'Same time', slug: 'same-time' });
        const ids: number[] = [];
        for (let i = 0; i < 5; i++) ids.push(await t.post(author, { categoryId }));
        // One after the other, so Postgres stores them in another order than their ids.
        for (const i of [2, 0, 4, 1, 3]) await t.db.query(`UPDATE "blogs" SET "createdAt" = '2026-01-01' WHERE "id" = $1`, [ids[i]]);

        const seen: number[] = [];
        for (const page of [1, 2, 3]) {
            const { items, total } = (await t.request('get', `/blog?category_id=${categoryId}&limit=2&page=${page}`)).body.result;
            expect(total).toBe(5);
            seen.push(...items.map((post) => post.id));
        }
        expect(seen).toEqual(ids.reverse());
    });

    it('lets the author change a draft and publish it', async () => {
        const id = await t.post(author, { status: 'draft' });
        const { id: tagId } = await t.db.getRepository(Tag).save({ name: 'redis', slug: 'redis' });
        // A form sends ids as text.
        expect((await change(id, { title: 'Public now', status: 'published', tagId: String(tagId) })).status).toBe(200);

        const { body } = await t.request('get', `/blog/${id}`);
        expect(body.result).toMatchObject({ title: 'Public now', content: '<p>text</p>', tag: { id: tagId, name: 'redis' } });
    });

    it('links the cover to the post and serves it', async () => {
        const { body } = await t
            .request('post', '/blog', author.accessToken)
            .field({ title: 'Cover', slug: 'cover', content: '<p>x</p>', categoryId: 1, tagId: 1, status: 'published' })
            .attach('thumbnail', await picture(), 'cover.png');
        const { thumbnailUrl } = (await t.request('get', `/blog/${body.result.id}`)).body.result;
        expect(thumbnailUrl).toMatch(/^http:\/\/localhost:3088\/images\/[\w-]+\.webp$/);

        const path = new URL(thumbnailUrl).pathname;
        expect((await t.request('get', path)).headers['content-type']).toBe('image/webp');

        // Removes the file from public/images again.
        const [{ id }] = await t.db.query('SELECT "id" FROM "images" WHERE "url" = $1', [path]);
        expect((await t.request('delete', `/images/${id}`, author.accessToken)).status).toBe(200);
        expect((await t.request('get', path)).status).not.toBe(200);
    });
});
