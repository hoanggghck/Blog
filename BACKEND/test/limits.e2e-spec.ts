import { Logger } from '@nestjs/common';

import { TestApp } from './setup/app';

const PASSWORD = '123456';

describe('limits', () => {
    let t: TestApp;

    const login = (name: string, password: string, address = '192.0.2.1') =>
        t
            .request('post', '/login')
            .set('X-Forwarded-For', address)
            .send({ email: `${name}@blog.test`, password });

    /** Sends an empty request to a public route. */
    const send = async (path: string, address: string) =>
        (await t.request('post', path).set('X-Forwarded-For', address).send({})).status;

    /** As if there had been that many uses already. */
    const setUses = (key: string, uses: number) => t.redis.set(`throttle:${key}`, uses, 'EX', 60);

    /** The statuses of `times` requests, one after the other. */
    const statuses = async (times: number, send: (i: number) => PromiseLike<{ status: number }>) => {
        const found: number[] = [];
        for (let i = 0; i < times; i++) found.push((await send(i)).status);
        return found;
    };

    beforeAll(async () => {
        t = await TestApp.start();
    });
    afterEach(() => jest.restoreAllMocks());
    afterAll(() => t.stop());

    it.each(['victim', 'nobody'])('stops guesses for %s after 10 wrong passwords, from whatever address', async (name) => {
        if (name === 'victim') await t.register(name);
        expect(await statuses(10, (i) => login(name, 'wrong-password', `192.0.2.${i}`))).toEqual(Array(10).fill(401));

        const answer = await login(name, PASSWORD, '192.0.2.99');
        expect([answer.status, answer.body.code]).toEqual([429, 'TOO_MANY_REQUESTS']);
        expect(answer.body.message).toMatch(/thử lại sau 15 phút$/);
    });

    it('forgets the wrong passwords after the right one', async () => {
        await t.register('careless');
        for (const round of [1, 2]) {
            expect([round, ...(await statuses(9, () => login('careless', 'wrong-password')))]).not.toContain(429);
            expect((await login('careless', PASSWORD)).status).toBe(201);
        }
    });

    it('allows an address 100 logins and registrations together, with Google or without', async () => {
        await setUses('sign-in:198.51.100.1', 99);
        expect(await send('/login', '198.51.100.1')).toBe(400);
        expect(await send('/register', '198.51.100.1')).toBe(429);
        expect(await send('/google-login', '198.51.100.1')).toBe(429);
        expect(await send('/register', '198.51.100.2')).toBe(400);
        // Whatever a visitor sends in this header, the proxy puts the real address behind it.
        expect(await send('/register', '198.51.100.2, 198.51.100.1')).toBe(429);
    });

    it('takes all IPv6 addresses of a customer for one', async () => {
        await setUses('sign-in:2001:db8:1::/56', 100);
        expect(await send('/login', '2001:db8:1:1::1')).toBe(429);
        expect(await send('/login', '2001:db8:1:2::1')).toBe(429);
        expect(await send('/login', '2001:db8:2:1::1')).toBe(400);
    });

    it('allows an address 600 refreshes', async () => {
        await setUses('refresh:198.51.100.1', 599);
        expect(await send('/refresh', '198.51.100.1')).toBe(401);
        expect(await send('/refresh', '198.51.100.1')).toBe(429);
    });

    it('allows a user 10 comments in a minute', async () => {
        const [chatty, quiet] = [await t.register('chatty'), await t.register('quiet')];
        const blogId = await t.post(quiet);
        const comment = (token: string) => t.request('post', '/comment', token).send({ blogId, content: 'x' });
        expect(await statuses(11, () => comment(chatty.accessToken))).toEqual([...Array(10).fill(201), 429]);
        expect((await comment(quiet.accessToken)).status).toBe(201);
    });

    it('allows a user 30 posts and images together', async () => {
        const author = await t.register('author');
        await setUses(`upload:${author.id}`, 29);
        const id = await t.post(author);
        const upload = t.request('post', '/images/upload', author.accessToken).attach('file', Buffer.from('x'), 'a.png');
        expect((await upload).status).toBe(429);
        expect((await t.request('put', `/blog/${id}`, author.accessToken).send({ title: 'x' })).status).toBe(429);
    });

    it.each([
        ['is away', () => jest.replaceProperty(t.redis, 'status', 'reconnecting')],
        [
            'fails',
            () =>
                jest.spyOn(t.redis, 'multi').mockImplementation(() => {
                    throw new Error('OOM');
                }),
        ],
        // Last, because later answers would be taken for those of the commands that got none.
        ['is silent', () => jest.spyOn(t.redis.stream, 'write').mockReturnValue(true)],
    ])('keeps nobody out while Redis %s', async (_name, breakRedis) => {
        jest.spyOn(Logger.prototype, 'error').mockImplementation();
        breakRedis();
        expect((await login('victim', PASSWORD)).status).toBe(201);
    });
});
