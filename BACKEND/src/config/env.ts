import { Logger } from '@nestjs/common';
import { registerAs } from '@nestjs/config';
import { plainToInstance, Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsUrl, Max, Min, validateSync } from 'class-validator';

const MIN_SECRET_LENGTH = 32;
const WEAK_SECRET = `JWT_SECRET must have at least ${MIN_SECRET_LENGTH} random characters, for example from "openssl rand -hex 32"`;

const withoutSlash = (address: string) => address.trim().replace(/\/+$/, '');

/** Every setting the backend reads. Add a new one here, with a rule, and to `.env.example`. */
export class Env {
    @IsIn(['development', 'test', 'production'])
    NODE_ENV: 'development' | 'test' | 'production' = 'development';

    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(65535)
    APP_PORT: number = 3088;

    @IsNotEmpty()
    DB_HOST: string;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(65535)
    DB_PORT: number = 5432;

    @IsNotEmpty()
    DB_USER: string;

    @IsNotEmpty()
    DB_PASS: string;

    @IsNotEmpty()
    DB_NAME: string;

    @IsNotEmpty()
    REDIS_HOST: string = 'localhost';

    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(65535)
    REDIS_PORT: number = 6379;

    @IsOptional()
    REDIS_PASSWORD?: string;

    /** Anyone who knows or guesses it can sign in as any user. */
    @IsNotEmpty()
    JWT_SECRET: string;

    /** Addresses of the frontend. In the environment they are separated by commas. */
    @Transform(({ value }) => value.split(',').map(withoutSlash).filter(Boolean))
    @IsUrl({ require_tld: false, require_protocol: true }, { each: true })
    CORS_ORIGINS: string[] = [];

    /** Public address of this server, used in the address of an uploaded cover. Without it: this machine, at APP_PORT. */
    @IsOptional()
    @Transform(({ value }) => withoutSlash(value))
    @IsUrl({ require_tld: false, require_protocol: true })
    BACKEND_URL: string;

    /** From the Google Cloud console, the same as in the frontend. Without it, Google login is off. */
    @IsOptional()
    GOOGLE_CLIENT_ID?: string;
}

/** Reads and checks the environment. Throws one error that names every problem, but never a value. */
export function readEnv(): Env {
    // An empty value in .env means "not set", so the default applies.
    const given = Object.fromEntries(Object.entries(process.env).filter(([, value]) => value !== ''));
    const env = plainToInstance(Env, given);
    // "whitelist" drops the variables that are not declared above.
    const problems = validateSync(env, { whitelist: true }).flatMap(({ constraints }) => Object.values(constraints ?? {}));

    // These defaults only work on a developer's machine.
    if (env.NODE_ENV === 'production') {
        if (env.JWT_SECRET && env.JWT_SECRET.length < MIN_SECRET_LENGTH) problems.push(WEAK_SECRET);
        for (const name of ['REDIS_HOST', 'CORS_ORIGINS', 'BACKEND_URL']) {
            if (!given[name]) problems.push(`${name} must be set in production`);
        }
    }

    if (problems.length) throw new Error(`Invalid configuration, see .env.example:\n- ${problems.join('\n- ')}`);
    env.BACKEND_URL ??= `http://localhost:${env.APP_PORT}`;
    return env;
}

/** For injection: `@Inject(envConfig.KEY) private readonly env: Env`. */
export const envConfig = registerAs('env', () => {
    const env = readEnv();
    if (env.JWT_SECRET.length < MIN_SECRET_LENGTH) Logger.warn(WEAK_SECRET, 'Env');
    return env;
});
