import type { INestApplication } from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import sharp from 'sharp';
import request, { type Response } from 'supertest';
import { DataSource } from 'typeorm';

import { AppModule } from 'src/app.module';
import { configureApp } from 'src/app.setup';
import { databaseOptions, redisOptions } from 'src/config/connections';
import { readEnv } from 'src/config/env';
import RoleSeeder from 'src/database/seeds/02-role.seed';
import { Category } from 'src/modules/category/entities/category.entity';
import { Tag } from 'src/modules/tag/entities/tag.entity';
import { User } from 'src/modules/user/entities/user.entity';
import { createRedisClient } from 'src/redis.module';

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
export type Account = { id: number; name: string; accessToken: string; refreshToken: string };

/** The cookies that the browser keeps after this answer. The value of a cleared one is ''. */
export const cookiesOf = (answer: Response): Record<string, string | undefined> =>
    Object.fromEntries((answer.get('Set-Cookie') ?? []).map((cookie) => cookie.split(';')[0].split('=')));

/** A PNG of one color. */
export const picture = (width = 8, height = 8) =>
    sharp({ create: { width, height, channels: 3, background: 'teal' } }).png().toBuffer();

/** Drops and creates the test database, so every test file starts with no table at all. */
export async function createEmptyDatabase() {
    const options = databaseOptions(readEnv());
    const server = new DataSource({ ...options, database: 'postgres', entities: [], migrationsRun: false });
    await server.initialize();
    await server.query(`DROP DATABASE IF EXISTS "${options.database}" WITH (FORCE)`);
    await server.query(`CREATE DATABASE "${options.database}"`);
    await server.destroy();
}

/** Puts the name of the test database before every key, so the keys never mix with yours. Deletes those of the last run. */
async function createEmptyRedis() {
    const keyPrefix = `${process.env.DB_NAME}:`;
    const redis = createRedisClient({ ...redisOptions(readEnv()), keyPrefix });
    for (const key of await redis.keys(`${keyPrefix}*`)) await redis.del(key.slice(keyPrefix.length));
    return redis;
}

/** The real app on an empty database. Its migrations build the tables. */
export class TestApp {
    private constructor(
        readonly app: INestApplication,
        readonly db: DataSource,
        readonly redis: Awaited<ReturnType<typeof createEmptyRedis>>,
    ) {}

    static async start() {
        await createEmptyDatabase();
        const redis = await createEmptyRedis();
        const module = await Test.createTestingModule({ imports: [AppModule] })
            .overrideProvider('REDIS_CLIENT')
            .useValue(redis)
            .compile();
        const app = module.createNestApplication<NestExpressApplication>({ logger: ['error'] });
        configureApp(app);
        await app.init();

        const db = app.get(DataSource);
        await new RoleSeeder().run(db);
        await db.getRepository(Category).save({ name: 'Backend', slug: 'backend' });
        await db.getRepository(Tag).save({ name: 'nestjs', slug: 'nestjs' });
        return new TestApp(app, db, redis);
    }

    async stop() {
        await this.app.close();
        this.redis.disconnect();
    }

    /** A request with an optional access token, from an address that CORS allows. */
    request(method: Method, path: string, token?: string) {
        const call = request(this.app.getHttpServer())[method](path).set('Origin', 'http://localhost:3000');
        return token === undefined ? call : call.set('Authorization', `Bearer ${token}`);
    }

    async register(name: string): Promise<Account> {
        const answer = await this.request('post', '/register').send({
            username: name,
            email: `${name}@blog.test`,
            password: '123456',
        });
        const { id } = await this.db.getRepository(User).findOneByOrFail({ name });
        return { id, name, ...answer.body.result, refreshToken: cookiesOf(answer).refreshToken };
    }

    async registerAdmin(name: string): Promise<Account> {
        const account = await this.register(name);
        await this.db.getRepository(User).update(account.id, { role: { id: 1 } });
        return account;
    }

    login(name: string) {
        return this.request('post', '/login').send({ email: `${name}@blog.test`, password: '123456' });
    }

    /** A token like the server's own, unless `secret` differs. */
    sign(payload: object, options: JwtSignOptions = {}) {
        return this.app.get(JwtService).sign(payload, { expiresIn: 60, ...options });
    }

    expiredToken(userId: number) {
        return this.sign({ sub: userId, typ: 'access' }, { expiresIn: -5 });
    }

    /** Creates a post through the API and returns its id. */
    async post(author: Account, fields: Record<string, unknown> = {}): Promise<number> {
        const slug = `post-${Math.random().toString(36).slice(2)}`;
        const answer = await this.request('post', '/blog', author.accessToken).send({
            title: slug,
            slug,
            content: '<p>text</p>',
            categoryId: 1,
            tagId: 1,
            status: 'published',
            ...fields,
        });
        if (answer.status !== 201) throw new Error(`No post created: ${answer.text}`);
        return answer.body.result.id;
    }
}
