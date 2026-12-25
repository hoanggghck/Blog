import 'dotenv/config';

// Reuses the Postgres and Redis of your .env, or the ones from docker compose, but never your database.
process.env.DB_HOST ||= 'localhost';
process.env.DB_USER ||= 'postgres';
process.env.DB_PASS ||= 'postgres';

Object.assign(process.env, {
    NODE_ENV: 'test',
    // Test files run at the same time, each worker in a database of its own.
    DB_NAME: `blog_test_${process.env.JEST_WORKER_ID}`,
    JWT_SECRET: 'only-for-tests-only-for-tests-only-for-tests',
    CORS_ORIGINS: 'http://localhost:3000',
    BACKEND_URL: 'http://localhost:3088',
    GOOGLE_CLIENT_ID: 'client-id-of-the-tests',
});
