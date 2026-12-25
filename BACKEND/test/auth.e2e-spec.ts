import { User } from 'src/modules/user/entities/user.entity';

import { Account, TestApp } from './setup/app';

describe('login and tokens', () => {
    let t: TestApp;
    let alice: Account;
    let bob: Account;

    const info = (token?: string) => t.request('get', '/info', token);
    const refresh = (token: string) => t.request('get', '/refresh').set('refreshToken', token);
    const unsigned = (payload: object) =>
        [{ alg: 'none' }, payload].map((part) => Buffer.from(JSON.stringify(part)).toString('base64url')).join('.') + '.';

    beforeAll(async () => {
        t = await TestApp.start();
        alice = await t.register('alice');
        bob = await t.register('bob');
    });
    afterAll(() => t.stop());

    it.each<[string, () => string | undefined]>([
        ['no token', () => undefined],
        ['a malformed token', () => 'garbage'],
        ['an unsigned token', () => unsigned({ sub: alice.id, typ: 'access' })],
        ['a token signed with another secret', () => t.sign({ sub: alice.id, typ: 'access' }, { secret: 'other' })],
        ['a refresh token', () => alice.refreshToken],
    ])('refuses %s as an access token', async (_name, token) => {
        const answer = await info(token());
        expect([answer.status, answer.body.code]).toEqual([401, 'UNAUTHORIZED']);
    });

    it('gives an expired access token its own code, so that the client refreshes it', async () => {
        const answer = await info(t.expiredToken(alice.id));
        expect([answer.status, answer.body.code]).toEqual([401, 'ACCESS_TOKEN_EXPIRED']);
    });

    it.each<[string, () => string]>([
        ['an unsigned token', () => unsigned({ sub: alice.id, typ: 'refresh', tokenSecret: 'x' })],
        [
            'a token signed with another secret',
            () => t.sign({ sub: alice.id, typ: 'refresh', tokenSecret: 'x' }, { secret: 'other' }),
        ],
        ['an unknown token', () => t.sign({ sub: alice.id, typ: 'refresh', tokenSecret: 'x' })],
        ['an access token', () => alice.accessToken],
    ])('refuses %s as a refresh token', async (_name, token) => {
        expect((await refresh(token())).status).toBe(401);
    });

    it('takes the user from the refresh token, whatever the access token says', async () => {
        const answer = await refresh(bob.refreshToken).set(
            'Authorization',
            `Bearer ${unsigned({ sub: alice.id, typ: 'access' })}`,
        );
        expect((await info(answer.body.result.accessToken)).body.result.name).toBe('bob');
        expect((await refresh(alice.refreshToken)).status).toBe(200);
    });

    it('ends the session when a used refresh token comes back', async () => {
        const first = (await t.login('alice')).body.result;
        const second = (await refresh(first.refreshToken)).body.result;
        expect((await refresh(first.refreshToken)).status).toBe(401);
        expect((await refresh(second.refreshToken)).status).toBe(401);
    });

    it('ends the session on logout', async () => {
        const session = (await t.login('alice')).body.result;
        expect((await t.request('get', '/logout', session.accessToken)).status).toBe(200);
        expect((await refresh(session.refreshToken)).status).toBe(401);
    });

    it('locks out a banned user', async () => {
        const banned = await t.registerAdmin('banned');
        await t.db.getRepository(User).update(banned.id, { status: 2 });
        expect((await t.login('banned')).status).toBe(403);
        expect((await refresh(banned.refreshToken)).status).toBe(401);
        expect((await t.request('get', '/user', banned.accessToken)).status).toBe(403);
    });

    it('registers an email once, also when two requests arrive together', async () => {
        const send = () =>
            t.request('post', '/register').send({ username: 'twin', email: 'twin@blog.test', password: '123456' });
        const statuses = (await Promise.all([send(), send()])).map((answer) => answer.status);
        expect(statuses.sort()).toEqual([201, 409]);
    });
});
