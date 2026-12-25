import { join } from 'path';
import type { RedisOptions } from 'ioredis';
import type { DataSourceOptions } from 'typeorm';

import type { Env } from './env';

/** Used by the app and by the scripts in `src/database/`. */
export const databaseOptions = (env: Env) =>
    ({
        type: 'postgres',
        host: env.DB_HOST,
        port: env.DB_PORT,
        username: env.DB_USER,
        password: env.DB_PASS,
        database: env.DB_NAME,
        entities: [join(__dirname, '../modules/**/entities/*.entity{.ts,.js}')],
        // Only migrations change the tables. Pending ones run on every connect, before anything else.
        synchronize: false,
        migrations: [join(__dirname, '../database/migrations/*{.ts,.js}')],
        migrationsRun: true,
    }) satisfies DataSourceOptions;

export const redisOptions = (env: Env): RedisOptions => ({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
});
