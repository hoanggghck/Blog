import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { runSeeders } from 'typeorm-extension';

import { IMAGE_FOLDER } from 'src/common/constant/image-folder';
import { databaseOptions } from 'src/config/connections';
import { readEnv } from 'src/config/env';
import { Baseline1798096850135 } from 'src/database/migrations/1798096850135-Baseline';
import { KeepImagesOnDisk1798182318186 } from 'src/database/migrations/1798182318186-KeepImagesOnDisk';
import { seed } from 'src/database/seed';
import { Image } from 'src/modules/image/entities/image.entity';
import { User } from 'src/modules/user/entities/user.entity';

import { createEmptyDatabase } from './setup/app';

// The real one looks for the seeds in dist/, which a test run does not build.
jest.mock('typeorm-extension', () => ({ ...jest.requireActual('typeorm-extension'), runSeeders: jest.fn() }));

describe('database', () => {
    let db: DataSource;

    const connect = (migrationsRun = true) =>
        new DataSource({ ...databaseOptions(readEnv()), migrationsRun }).initialize();
    /** What TypeORM would still change to make the tables match the entities. */
    const differences = async () =>
        (await db.driver.createSchemaBuilder().log()).upQueries.map(({ query }) => query);

    beforeEach(createEmptyDatabase);
    afterEach(() => db.destroy());

    it('is built from nothing by the migrations, as the entities describe it', async () => {
        db = await connect();
        expect(await differences()).toEqual([]);
    });

    it('keeps its data when it was made before there were migrations', async () => {
        db = await connect(false);
        const runner = db.createQueryRunner();
        await new Baseline1798096850135().up(runner);
        await runner.query(`ALTER TABLE "images" DROP COLUMN "ownerId"`);
        await runner.query(`INSERT INTO "images" ("filename", "mimetype", "data", "url") VALUES ('a', 'a', 'a picture', 'a')`);
        await db.destroy();

        db = await connect();
        expect(await differences()).toEqual([]);
        expect(await db.getRepository(Image).count()).toBe(1);
        rmSync(join(IMAGE_FOLDER, 'a'));
    });

    it('has every image on disk before it deletes the copies in the database', async () => {
        db = await connect();
        const runner = db.createQueryRunner();
        await new KeepImagesOnDisk1798182318186().down(runner);
        await runner.query(`DELETE FROM migrations WHERE name = 'KeepImagesOnDisk1798182318186'`);

        const images = [
            { name: 'test-missing.png', onDisk: undefined, inDatabase: 'a picture' },
            // What is left when a write or a copy breaks off, for example on a full disk
            { name: 'test-cut-off.png', onDisk: 'a pic', inDatabase: 'a picture' },
            { name: 'test-complete.png', onDisk: 'a picture', inDatabase: 'a picture' },
            // After the migration was taken back once, the database has an empty copy of every image.
            { name: 'test-only-on-disk.png', onDisk: 'a picture', inDatabase: '' },
        ];
        mkdirSync(IMAGE_FOLDER, { recursive: true });
        for (const { name, onDisk, inDatabase } of images) {
            if (onDisk) writeFileSync(join(IMAGE_FOLDER, name), onDisk);
            await runner.query(`INSERT INTO "images" ("filename", "mimetype", "data", "url") VALUES ($1, 'a', $2, 'a')`, [name, inDatabase]);
        }
        await db.destroy();

        db = await connect();
        const files = images.map(({ name }) => [name, readFileSync(join(IMAGE_FOLDER, name), 'utf8')]);
        for (const { name } of images) rmSync(join(IMAGE_FOLDER, name));
        expect(files).toEqual(images.map(({ name }) => [name, 'a picture']));
    });

    it('can be repaired after a version from before migrations has opened it', async () => {
        db = await connect();
        await db.query(`ALTER TABLE "images" DROP COLUMN "ownerId", DROP COLUMN "width", DROP COLUMN "height", ADD "data" bytea NOT NULL`);
        await db.query(`ALTER TABLE "users" DROP COLUMN "googleId"`);
        await db.query(`DROP INDEX "IDX_6606e50d3a1b4a5fe6b301c9c8"`);
        // As README.md says
        await db.query(`DELETE FROM migrations WHERE name NOT LIKE 'ReplaceTokensWithSessions%'`);
        await db.destroy();

        db = await connect();
        expect(await differences()).toEqual([]);
    });

    it('is filled by the seed only while it has no user', async () => {
        db = await connect();
        await seed();
        expect(runSeeders).toHaveBeenCalledTimes(1);

        await db.getRepository(User).save({ name: 'first', email: 'first@blog.test' });
        await seed();
        expect(runSeeders).toHaveBeenCalledTimes(1);
    });
});
