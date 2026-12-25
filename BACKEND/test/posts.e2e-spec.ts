import { Blog } from 'src/modules/blog/entities/blog.entity';
import { Tag } from 'src/modules/tag/entities/tag.entity';

import { Account, TestApp } from './setup/app';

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
            .attach('thumbnail', Buffer.from('picture'), 'cover.png');
        const { thumbnailUrl } = (await t.request('get', `/blog/${body.result.id}`)).body.result;
        expect(thumbnailUrl).toMatch(/^http:\/\/localhost:3088\/images\/\d+-cover\.png$/);

        const path = new URL(thumbnailUrl).pathname;
        expect((await t.request('get', path)).body.toString()).toBe('picture');

        // Removes the file from public/images again.
        const [{ id }] = await t.db.query('SELECT "id" FROM "images" WHERE "url" = $1', [path]);
        expect((await t.request('delete', `/images/${id}`, author.accessToken)).status).toBe(200);
        expect((await t.request('get', path)).status).not.toBe(200);
    });
});
