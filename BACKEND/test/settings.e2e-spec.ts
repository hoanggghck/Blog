import { readEnv } from 'src/config/env';

describe('settings', () => {
    const original = { ...process.env };
    afterEach(() => {
        process.env = { ...original };
    });

    const problems = (changes: Record<string, string>) => {
        Object.assign(process.env, changes);
        try {
            readEnv();
            return [];
        } catch (error) {
            return (error as Error).message.split('\n- ').slice(1);
        }
    };

    it('accepts the settings of the tests, and fills in what may be left out', () => {
        expect(problems({ APP_PORT: '', DB_PORT: '', REDIS_HOST: '', BACKEND_URL: '' })).toEqual([]);
        expect(readEnv()).toMatchObject({ APP_PORT: 3088, DB_PORT: 5432, REDIS_HOST: 'localhost', BACKEND_URL: 'http://localhost:3088' });

        // The address of the covers follows the port.
        process.env.APP_PORT = '4000';
        expect(readEnv()).toMatchObject({ APP_PORT: 4000, BACKEND_URL: 'http://localhost:4000' });
    });

    it('leaves out the variables of other programs', () => {
        Object.assign(process.env, { REDIS_PASSWORD: 'p', SOMETHING_ELSE: 'x' });
        expect(readEnv()).toHaveProperty('REDIS_PASSWORD', 'p');
        expect(readEnv()).not.toHaveProperty('SOMETHING_ELSE');
    });

    it('names every missing or wrong value at once', () => {
        expect(problems({ DB_NAME: '', JWT_SECRET: '', DB_PORT: '0', CORS_ORIGINS: 'http://a.test,nonsense' })).toEqual([
            'DB_PORT must not be less than 1',
            'DB_NAME should not be empty',
            'JWT_SECRET should not be empty',
            'each value in CORS_ORIGINS must be a URL address',
        ]);
    });

    it('refuses development values in production, without printing the secret', () => {
        const found = problems({ NODE_ENV: 'production', JWT_SECRET: 'short', REDIS_HOST: '', BACKEND_URL: '', CORS_ORIGINS: '' });
        expect(found).toHaveLength(4);
        expect(found.join()).not.toContain('short');
    });
});
