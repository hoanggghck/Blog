import type { Response } from 'supertest';

import { Category } from 'src/modules/category/entities/category.entity';
import { Comment } from 'src/modules/comment/entities/comment.entity';
import { Image } from 'src/modules/image/entities/image.entity';
import { Tag } from 'src/modules/tag/entities/tag.entity';
import { User } from 'src/modules/user/entities/user.entity';

import { Account, picture, TestApp } from './setup/app';

describe('who may do what', () => {
    let t: TestApp;
    let owner: Account;
    let other: Account;
    let admin: Account;
    let post: number;
    let count = 0;

    const unique = () => ({ name: `n${++count}`, slug: `s${count}` });
    const category = async () => (await t.db.getRepository(Category).save(unique())).id;
    const tag = async () => (await t.db.getRepository(Tag).save(unique())).id;
    const user = async () => (await t.db.getRepository(User).save({ name: 'x', email: `x${++count}@blog.test` })).id;
    const comment = async () =>
        (await t.db.getRepository(Comment).save({ content: 'x', blogId: post, userId: owner.id })).id;
    const image = async () => {
        const file = { filename: 'a.png', mimetype: 'image/png', url: '/images/a.png' };
        return (await t.db.getRepository(Image).save({ ...file, ownerId: owner.id })).id;
    };

    /** Removes the image again, because an upload also writes a file to public/images. */
    const upload = async (token?: string) => {
        const answer = await t.request('post', '/images/upload', token).attach('file', await picture(), 'a.png');
        if (answer.status === 201) await t.request('delete', `/images/${answer.body.result.id}`, admin.accessToken);
        return answer;
    };

    beforeAll(async () => {
        t = await TestApp.start();
        owner = await t.register('owner');
        other = await t.register('other');
        admin = await t.registerAdmin('admin');
        post = await t.post(owner);
    });
    afterAll(() => t.stop());

    // The callers, in this order: no token, malformed, expired, another user, the owner, an admin.
    const ownerOrAdmin = [401, 401, 401, 403, 200, 200];
    const adminOnly = [401, 401, 401, 403, 403, 200];
    const signedIn = [401, 401, 401, 200, 200, 200];
    const signedInToCreate = [401, 401, 401, 201, 201, 201];

    it.each<[string, number[], (token?: string) => Promise<Response>]>([
        ['POST /blog', signedInToCreate, async (token) => t.request('post', '/blog', token).send({ title: 'x', slug: unique().slug, content: 'x', categoryId: 1, tagId: 1 })],
        ['PUT /blog/:id', ownerOrAdmin, async (token) => t.request('put', `/blog/${await t.post(owner)}`, token).send({ title: 'x' })],
        ['DELETE /blog/:id', ownerOrAdmin, async (token) => t.request('delete', `/blog/${await t.post(owner)}`, token)],
        ['POST /comment', signedInToCreate, async (token) => t.request('post', '/comment', token).send({ blogId: post, content: 'x' })],
        ['PATCH /comment/:id', [401, 401, 401, 403, 200, 403], async (token) => t.request('patch', `/comment/${await comment()}`, token).send({ content: 'y' })],
        ['DELETE /comment/:id', ownerOrAdmin, async (token) => t.request('delete', `/comment/${await comment()}`, token)],
        ['POST /blogs/:blogId/reactions', signedInToCreate, async (token) => t.request('post', `/blogs/${post}/reactions`, token)],
        ['DELETE /blogs/:blogId/reactions', signedIn, async (token) => t.request('delete', `/blogs/${post}/reactions`, token)],
        ['POST /images/upload', signedInToCreate, upload],
        ['DELETE /images/:id', ownerOrAdmin, async (token) => t.request('delete', `/images/${await image()}`, token)],
        ['POST /category', [...adminOnly.slice(0, 5), 201], async (token) => t.request('post', '/category', token).send(unique())],
        ['PUT /category/:id', adminOnly, async (token) => t.request('put', `/category/${await category()}`, token).send(unique())],
        ['DELETE /category/:id', adminOnly, async (token) => t.request('delete', `/category/${await category()}`, token)],
        ['POST /tag', [...adminOnly.slice(0, 5), 201], async (token) => t.request('post', '/tag', token).send(unique())],
        ['PUT /tag/:id', adminOnly, async (token) => t.request('put', `/tag/${await tag()}`, token).send(unique())],
        ['DELETE /tag/:id', adminOnly, async (token) => t.request('delete', `/tag/${await tag()}`, token)],
        ['GET /user', adminOnly, async (token) => t.request('get', '/user', token)],
        ['GET /user/:id', adminOnly, async (token) => t.request('get', `/user/${owner.id}`, token)],
        ['PATCH /user/:id', adminOnly, async (token) => t.request('patch', `/user/${await user()}`, token).send({ username: 'y', email: `y${++count}@blog.test` })],
        ['DELETE /user/:id', adminOnly, async (token) => t.request('delete', `/user/${await user()}`, token)],
        ['GET /blog/full', signedIn, async (token) => t.request('get', '/blog/full', token)],
    ])('%s', async (_name, expected, send) => {
        const statuses: number[] = [];
        for (const token of [undefined, 'garbage', t.expiredToken(owner.id), other.accessToken, owner.accessToken, admin.accessToken]) {
            statuses.push((await send(token)).status);
        }
        expect(statuses).toEqual(expected);
    });

    it('shows visitors only published posts', async () => {
        const categoryId = await category();
        const [draft, archived, published] = [
            await t.post(owner, { categoryId, status: 'draft' }),
            await t.post(owner, { categoryId, status: 'archived' }),
            await t.post(owner, { categoryId }),
        ];

        const statuses = [draft, archived, published].map(async (id) => (await t.request('get', `/blog/${id}`)).status);
        expect(await Promise.all(statuses)).toEqual([404, 404, 200]);

        const list = (await t.request('get', `/blog?category_id=${categoryId}`)).body.result;
        expect([list.total, list.items.map((post) => post.id)]).toEqual([1, [published]]);

        const counts = (await t.request('get', '/blog/count-category')).body.result;
        expect(counts.find((row) => row.id === categoryId).count).toBe(1);
    });

    it('lists every own post to its author, and every post to an admin', async () => {
        const draft = await t.post(owner, { status: 'draft' });
        const ids = async ({ accessToken }: Account) =>
            (await t.request('get', '/blog/full', accessToken)).body.result.items.map((post) => post.id);

        expect(await ids(owner)).toContain(draft);
        expect(await ids(admin)).toContain(draft);
        expect(await ids(other)).not.toContain(draft);
    });

    it('changes the user in the address, not the one with the same name', async () => {
        const id = await user();
        const body = { username: other.name, email: 'renamed@blog.test' };
        expect((await t.request('patch', `/user/${id}`, admin.accessToken).send(body)).status).toBe(200);

        const users = t.db.getRepository(User);
        expect(await users.findOneBy({ id })).toMatchObject({ name: other.name, email: 'renamed@blog.test' });
        expect(await users.findOneBy({ id: other.id })).toMatchObject({ email: 'other@blog.test' });
    });
});
