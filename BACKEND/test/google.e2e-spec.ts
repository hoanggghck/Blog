import { Logger } from '@nestjs/common';
import type { JwtSignOptions } from '@nestjs/jwt';
import { generateKeyPairSync } from 'crypto';
import type { Repository } from 'typeorm';

import { envConfig } from 'src/config/env';
import { GoogleTokenService } from 'src/modules/auth/google-token.service';
import { User } from 'src/modules/user/entities/user.entity';

import { cookiesOf, TestApp } from './setup/app';

const newKeys = () =>
    generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });

describe('Google login', () => {
    const google = newKeys();
    // Google publishes its keys under their names.
    const askGoogle = jest.spyOn(globalThis, 'fetch').mockImplementation(async () => {
        const headers = { 'Cache-Control': 'public, max-age=20000, must-revalidate' };
        return new Response(JSON.stringify({ 'key-1': google.publicKey }), { headers });
    });
    let t: TestApp;
    let users: Repository<User>;
    let count = 0;

    /** What Google's button gives to the browser, apart from the changes. */
    const idToken = (claims: object = {}, options: JwtSignOptions = {}) => {
        const account = { sub: `google-${++count}`, email: `user${count}@gmail.com`, email_verified: true, name: 'Lan' };
        return t.sign(
            { iss: 'https://accounts.google.com', aud: process.env.GOOGLE_CLIENT_ID, ...account, ...claims },
            { secret: google.privateKey, algorithm: 'RS256', keyid: 'key-1', ...options },
        );
    };
    const login = (token?: unknown) => t.request('post', '/google-login').send({ idToken: token });

    beforeAll(async () => {
        t = await TestApp.start();
        users = t.db.getRepository(User);
    });
    afterAll(async () => {
        await t.stop();
        jest.restoreAllMocks();
    });

    it('creates the user at the first login', async () => {
        const picture = 'https://lh3.googleusercontent.com/a/x';
        const answer = await login(idToken({ sub: 'new', email: 'New.User@Gmail.com', name: 'Người Mới', picture }));
        expect([answer.status, answer.body.result]).toEqual([201, { accessToken: expect.any(String) }]);
        expect(cookiesOf(answer)).toEqual({ refreshToken: expect.any(String), signedIn: '1' });

        expect(await users.findOneBy({ googleId: 'new' })).toMatchObject({
            email: 'new.user@gmail.com',
            name: 'Người Mới',
            avatarUrl: picture,
            passwordHash: null,
            role: { name: 'blogger' },
        });
        const { result } = (await t.request('get', '/info', answer.body.result.accessToken)).body;
        expect([result.name, result.googleId]).toEqual(['Người Mới', undefined]);
    });

    it('finds the user again after the email of the Google account has changed', async () => {
        await login(idToken({ sub: 'moved', email: 'before@gmail.com' }));
        expect((await login(idToken({ sub: 'moved', email: 'after@gmail.com' }))).status).toBe(201);
        expect(await users.findOneBy({ googleId: 'moved' })).toMatchObject({ email: 'before@gmail.com' });
        expect(await users.existsBy({ email: 'after@gmail.com' })).toBe(false);
    });

    it('names a user without a name after the email', async () => {
        await login(idToken({ sub: 'nameless', email: 'nameless@gmail.com', name: undefined }));
        expect(await users.findOneBy({ googleId: 'nameless' })).toMatchObject({ name: 'nameless', avatarUrl: null });
    });

    it.each<[string, () => string]>([
        ['for another site', () => idToken({ aud: 'another-client-id' })],
        ['of another issuer', () => idToken({ iss: 'https://accounts.evil.test' })],
        ['that has expired', () => idToken({}, { expiresIn: -5 })],
        ['signed with another key', () => idToken({}, { secret: newKeys().privateKey })],
        ['signed with a key that Google does not have', () => idToken({}, { keyid: 'key-2' })],
        ['signed with the public key as if it was a secret', () => idToken({}, { secret: google.publicKey, algorithm: 'HS256' })],
        ['signed with the secret of this server', () => idToken({}, { secret: process.env.JWT_SECRET, algorithm: 'HS256', keyid: 'key-2' })],
        ['with the signature of another token', () => idToken().replace(/[^.]+$/, idToken().split('.')[2])],
        ['without the id of an account', () => idToken({ sub: undefined })],
        ['whose email Google has not checked', () => idToken({ email_verified: false })],
        ['without an email', () => idToken({ email: undefined })],
    ])('refuses a token %s', async (_name, token) => {
        const before = await users.count();
        const answer = await login(token());
        expect([answer.status, answer.body.code, cookiesOf(answer)]).toEqual([401, 'UNAUTHORIZED', {}]);
        expect(await users.count()).toBe(before);
    });

    it('does not open an account that has a password', async () => {
        await t.register('alice');
        const answer = await login(idToken({ email: 'Alice@blog.test' }));
        expect([answer.status, cookiesOf(answer)]).toEqual([409, {}]);
        expect(answer.body.message).toBe('Email này đã đăng ký bằng mật khẩu, vui lòng đăng nhập bằng mật khẩu');
        expect(await users.findOneBy({ name: 'alice' })).toMatchObject({ googleId: null });
        expect((await t.login('alice')).status).toBe(201);
    });

    it('lets users of the old Google login in, who have neither a password nor a role', async () => {
        const { id } = await users.save({ name: 'old', email: 'old@gmail.com' });
        expect((await login(idToken({ sub: 'old', email: 'old@gmail.com' }))).status).toBe(201);
        expect(await users.findOneBy({ id })).toMatchObject({ googleId: 'old', role: { name: 'blogger' } });
        expect((await login(idToken({ sub: 'somebody-else', email: 'old@gmail.com' }))).status).toBe(409);
    });

    it.each([{ status: 2 } as const, { isActive: false }])('locks out a user with %j', async (change) => {
        const sub = JSON.stringify(change);
        await login(idToken({ sub }));
        await users.update({ googleId: sub }, change);
        const answer = await login(idToken({ sub }));
        expect([answer.status, cookiesOf(answer)]).toEqual([403, {}]);
    });

    it.each([undefined, '', 'garbage', { a: 1 }])('answers 400 to %j', async (token) => {
        expect((await login(token)).status).toBe(400);
    });

    it('is off without a client ID', async () => {
        const off = jest.replaceProperty(t.app.get(envConfig.KEY), 'GOOGLE_CLIENT_ID', undefined);
        const answer = await login(idToken());
        off.restore();
        expect([answer.status, answer.body.message]).toEqual([404, 'Đăng nhập Google chưa được bật']);
    });

    it('asks Google for its keys only when the old ones are out of date, and signs nobody in without them', async () => {
        expect(askGoogle).toHaveBeenCalledTimes(1);

        t.app.get(GoogleTokenService)['certificatesExpireAt'] = 0;
        const log = jest.spyOn(Logger.prototype, 'error').mockImplementation();
        askGoogle.mockResolvedValueOnce(new Response('', { status: 503 }));
        expect((await login(idToken())).status).toBe(500);
        log.mockRestore();

        expect((await login(idToken())).status).toBe(201);
        expect((await login(idToken())).status).toBe(201);
        expect(askGoogle).toHaveBeenCalledTimes(3);
    });
});
