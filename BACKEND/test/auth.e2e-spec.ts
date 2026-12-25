import { getRepositoryToken } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { MoreThan, type Repository } from 'typeorm';

import { Session } from 'src/modules/auth/entities/session.entity';
import { User } from 'src/modules/user/entities/user.entity';

import { Account, cookiesOf, TestApp } from './setup/app';

describe('login and tokens', () => {
    let t: TestApp;
    let alice: Account;
    let bob: Account;

    const info = (token?: string) => t.request('get', '/info', token);
    /** A request from a browser that has this refresh token. */
    const withCookie = (path: string, token: string) =>
        t.request('post', path).set('Cookie', `theme=dark; refreshToken=${token}; signedIn=1`);
    const refresh = (token: string) => withCookie('/refresh', token);
    const signIn = async (name: string) => cookiesOf(await t.login(name)).refreshToken!;
    /** Refreshes and returns the token to send next time. */
    const renew = async (token: string) => cookiesOf(await refresh(token)).refreshToken!;
    /** As if the last refresh of every session was a minute ago. */
    const wait = () =>
        t.db
            .getRepository(Session)
            .update({ replacedAt: MoreThan(new Date(0)) }, { replacedAt: new Date(Date.now() - 60_000) });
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
        ['a refresh token of an older version', () => t.sign({ sub: alice.id, typ: 'refresh', tokenSecret: 'x' })],
    ])('refuses %s as an access token', async (_name, token) => {
        const answer = await info(token());
        expect([answer.status, answer.body.code]).toEqual([401, 'UNAUTHORIZED']);
    });

    it('gives an expired access token its own code, so that the client refreshes it', async () => {
        const answer = await info(t.expiredToken(alice.id));
        expect([answer.status, answer.body.code]).toEqual([401, 'ACCESS_TOKEN_EXPIRED']);
    });

    it.each<[string, () => string]>([
        ['an empty token', () => ''],
        ['a malformed token', () => 'garbage.garbage'],
        ['a session without its secret', () => alice.refreshToken.split('.')[0]],
        ['an unknown session', () => `${randomUUID()}.${alice.refreshToken.split('.')[1]}`],
        ['an access token', () => alice.accessToken],
        ['a refresh token of an older version', () => t.sign({ sub: alice.id, typ: 'refresh', tokenSecret: 'x' })],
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

    it('signs in by email, whatever its capital letters', async () => {
        const body = { email: ' Alice@BLOG.test ', password: '123456' };
        expect((await t.request('post', '/login').send(body)).status).toBe(201);
        expect((await t.request('post', '/register').send({ ...body, username: 'alice2' })).status).toBe(409);
    });

    it('does not tell whether an email has an account', async () => {
        await t.db.getRepository(User).save({ name: 'google', email: 'without-password@blog.test' });
        const compare = jest.spyOn(jest.requireActual<typeof import('bcrypt')>('bcrypt'), 'compare');
        for (const email of ['alice@blog.test', 'nobody@blog.test', 'without-password@blog.test']) {
            const answer = await t.request('post', '/login').send({ email, password: 'wrong-password' });
            expect([answer.status, answer.body.code]).toEqual([401, 'UNAUTHORIZED']);
            expect(answer.body.message).toBe('Email hoặc mật khẩu không đúng');
        }
        // The slow part of a login, so the time does not tell it either.
        expect(compare).toHaveBeenCalledTimes(3);
        compare.mockRestore();
    });

    it('keeps every browser of a user signed in', async () => {
        const phone = await signIn('alice');
        const laptop = await signIn('alice');
        expect((await refresh(phone)).status).toBe(200);
        expect((await refresh(laptop)).status).toBe(200);
    });

    it('gives the same new token to all tabs that refresh together', async () => {
        const token = await signIn('alice');
        const next = await Promise.all([renew(token), renew(token), renew(token)]);
        expect(new Set(next).size).toBe(1);
        // A tab that starts a moment later sends the new token already, and does not make it old.
        expect(await renew(next[0])).toBe(next[0]);
        expect(await renew(token)).toBe(next[0]);
    });

    it('stays signed in when an answer was lost, however long ago', async () => {
        const token = await signIn('alice');
        const lost = await renew(token);
        await wait();
        expect(await renew(token)).toBe(lost);
        expect((await refresh(lost)).status).toBe(200);
    });

    it('ends the session, and no other one, when an older token comes back', async () => {
        const other = await signIn('alice');
        const stolen = await signIn('alice');
        const second = await renew(stolen);
        await wait();
        const third = await renew(second);
        expect(new Set([stolen, second, third]).size).toBe(3);

        expect((await refresh(stolen)).status).toBe(401);
        expect((await refresh(third)).status).toBe(401);
        expect((await refresh(other)).status).toBe(200);
    });

    it('ends the session after 30 days, and forgets it at the next login', async () => {
        const token = await signIn('bob');
        const [id] = token.split('.');
        const sessions = t.db.getRepository(Session);
        const days = ((await sessions.findOneByOrFail({ id })).expiresAt.getTime() - Date.now()) / 86_400_000;
        expect(days).toBeCloseTo(30, 2);

        await sessions.update(id, { expiresAt: new Date() });
        expect((await refresh(token)).status).toBe(401);
        await signIn('bob');
        expect(await sessions.existsBy({ id })).toBe(false);
    });

    it('puts the refresh token into a cookie that JavaScript cannot read, and nowhere else', async () => {
        const login = await t.login('alice');
        const answers = [login, await refresh(cookiesOf(login).refreshToken!)];
        for (const answer of answers) {
            expect(answer.body.result).toEqual({ accessToken: expect.any(String) });
            const [token, marker] = answer.get('Set-Cookie')!;
            const flags = /; Max-Age=(\d+); Path=\/; Expires=[^;]+;( HttpOnly;)? Secure; SameSite=Lax$/;
            expect(token).toMatch(/^refreshToken=[\w-]{36}\.[\w-]{43};/);
            expect(marker).toMatch(/^signedIn=1;/);
            expect(flags.exec(token)?.[2]).toBe(' HttpOnly;');
            expect(flags.exec(marker)?.[2]).toBeUndefined();
            expect(Number(flags.exec(token)?.[1]) / 86_400).toBeCloseTo(30, 2);
        }
        const [id, secret] = cookiesOf(login).refreshToken!.split('.');
        expect(JSON.stringify(await t.db.getRepository(Session).findOneBy({ id }))).not.toContain(secret);
    });

    it('removes the cookies when the session is over', async () => {
        const answer = await refresh('garbage');
        expect([answer.status, cookiesOf(answer)]).toEqual([401, { refreshToken: '', signedIn: '' }]);
    });

    it('ends the session of this browser on logout, also when the access token has expired', async () => {
        const [here, elsewhere] = [await signIn('alice'), await signIn('alice')];
        const answer = await withCookie('/logout', here).set('Authorization', `Bearer ${t.expiredToken(alice.id)}`);
        expect([answer.status, cookiesOf(answer)]).toEqual([200, { refreshToken: '', signedIn: '' }]);
        expect((await refresh(here)).status).toBe(401);
        expect((await refresh(elsewhere)).status).toBe(200);
        expect((await t.request('post', '/logout')).status).toBe(200);
    });

    it('gives no new token when a logout ends the session during the refresh', async () => {
        const token = await signIn('alice');
        const sessions = t.app.get<Repository<Session>>(getRepositoryToken(Session));
        const update = jest.spyOn(sessions, 'update').mockImplementationOnce(async () => {
            await sessions.delete({ id: token.split('.')[0] });
            return { affected: 0, raw: [], generatedMaps: [] };
        });
        const answer = await refresh(token);
        update.mockRestore();
        expect([answer.status, cookiesOf(answer)]).toEqual([401, { refreshToken: '', signedIn: '' }]);
    });

    it('ends the former session of a browser that signs in again', async () => {
        const [former, elsewhere] = [await signIn('alice'), await signIn('bob')];
        const answer = await withCookie('/login', former).send({ email: 'bob@blog.test', password: '123456' });
        expect((await refresh(former)).status).toBe(401);
        expect((await refresh(elsewhere)).status).toBe(200);
        expect((await refresh(cookiesOf(answer).refreshToken!)).status).toBe(200);

        const failed = await signIn('alice');
        expect((await withCookie('/login', failed).send({ email: 'bob@blog.test', password: 'wrong-password' })).status).toBe(401);
        expect((await refresh(failed)).status).toBe(200);
    });

    it('does not use the cookie for a page of another site', async () => {
        const token = await signIn('alice');
        for (const path of ['/refresh', '/logout']) {
            expect((await withCookie(path, token).set('Origin', 'http://evil.test')).status).toBe(403);
        }
        expect((await refresh(token)).status).toBe(200);
    });

    it('locks out a banned user', async () => {
        const banned = await t.registerAdmin('banned');
        await t.db.getRepository(User).update(banned.id, { status: 2 });
        expect((await t.login('banned')).status).toBe(403);
        expect((await refresh(banned.refreshToken)).status).toBe(401);
        expect((await t.request('get', '/user', banned.accessToken)).status).toBe(403);
    });

    it('signs out a user who is deleted', async () => {
        const admin = await t.registerAdmin('admin');
        const gone = await t.register('gone');
        expect((await t.request('delete', `/user/${gone.id}`, admin.accessToken)).status).toBe(200);
        expect((await refresh(gone.refreshToken)).status).toBe(401);
    });

    it('registers an email once, also when two requests arrive together', async () => {
        const send = () =>
            t.request('post', '/register').send({ username: 'twin', email: 'twin@blog.test', password: '123456' });
        const statuses = (await Promise.all([send(), send()])).map((answer) => answer.status);
        expect(statuses.sort()).toEqual([201, 409]);
    });
});
