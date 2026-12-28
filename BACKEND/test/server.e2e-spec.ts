import { Logger } from '@nestjs/common';
import { once } from 'events';
import { Agent, get, type IncomingMessage, type Server } from 'http';
import { connect, type AddressInfo } from 'net';
import { setImmediate } from 'timers/promises';

import { TestApp } from './setup/app';

describe('the server', () => {
    let t: TestApp;
    beforeAll(async () => {
        t = await TestApp.start();
    });
    afterAll(() => t.stop());

    it('tells everybody whether it runs, and whether Postgres answers', async () => {
        const health = async () => {
            const [live, ready] = [await t.request('get', '/health/live'), await t.request('get', '/health/ready')];
            return [live.status, ready.status, ready.body.message];
        };
        expect(await health()).toEqual([200, 200, 'Máy chủ sẵn sàng']);

        const log = jest.spyOn(Logger.prototype, 'error').mockImplementation();
        const query = jest.spyOn(t.db, 'query').mockRejectedValue(new Error('the reason'));
        expect(await health()).toEqual([200, 503, 'Cơ sở dữ liệu không trả lời']);
        expect(log.mock.calls.join()).toContain('the reason');
        // It takes the connection, but says nothing.
        query.mockReturnValue(new Promise(() => {}));
        expect(await health()).toEqual([200, 503, 'Cơ sở dữ liệu không trả lời']);
        query.mockRestore();
        log.mockRestore();
    });

    it('sends security headers, and lets pages on another address show nothing but images', async () => {
        const { headers } = await t.request('get', '/category');
        expect(headers).toMatchObject({ 'x-content-type-options': 'nosniff', 'cross-origin-resource-policy': 'same-origin' });
        expect(headers).not.toHaveProperty('x-powered-by');
        expect(headers).not.toHaveProperty('strict-transport-security');

        const image = await t.request('get', '/images/none.webp');
        expect(image.headers['cross-origin-resource-policy']).toBe('cross-origin');
    });

    // The last one, because it stops the server.
    it('answers a running request before it stops, and waits for no other connection', async () => {
        await t.app.listen(0);
        const server: Server = t.app.getHttpServer();
        const { port } = server.address() as AddressInfo;
        // Browsers open one in advance.
        connect(port).on('error', () => {});

        // The request waits for this lock.
        const lock = t.db.createQueryRunner();
        await lock.startTransaction();
        await lock.query('LOCK TABLE "tags"');
        const received = once(server, 'request');
        const answer = once(get({ port, path: '/tag', agent: new Agent({ keepAlive: true }) }), 'response');
        await received;

        const stopped = t.app.close();
        while (server.listening) await setImmediate();
        await lock.rollbackTransaction();
        await lock.release();

        const [response] = (await answer) as [IncomingMessage];
        expect(response.statusCode).toBe(200);
        expect(response.headers.connection).toBe('close');
        response.resume();
        await stopped;
    });
});
