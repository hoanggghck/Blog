import { Logger } from '@nestjs/common';
import { mkdirSync, statSync, writeFileSync } from 'fs';
import { basename, join } from 'path';
import { MigrationInterface, QueryRunner } from 'typeorm';

import { IMAGE_FOLDER } from 'src/common/constant/image-folder';

const pathOf = (filename: string) => join(IMAGE_FOLDER, basename(filename));

/** The table also had the bytes of every image. This writes those that are missing on disk, before it deletes them. */
export class KeepImagesOnDisk1798182318186 implements MigrationInterface {
    name = 'KeepImagesOnDisk1798182318186';

    public async up(queryRunner: QueryRunner): Promise<void> {
        // A server of the earlier version may still run. If it could add an image during this, the bytes would be deleted
        // below. Now its upload waits and then fails.
        await queryRunner.query(`LOCK TABLE "images" IN SHARE ROW EXCLUSIVE MODE`);
        if (await queryRunner.hasColumn('images', 'data')) {
            mkdirSync(IMAGE_FOLDER, { recursive: true });
            // After `down` the copies are empty, and only the files have those images.
            const images: { id: number; filename: string; size: number }[] = await queryRunner.query(
                `SELECT "id", "filename", octet_length("data") AS "size" FROM "images" WHERE octet_length("data") > 0`,
            );
            // A file of another size is what was left when a write or a copy broke off, for example on a full disk.
            const missing = images.filter(
                ({ filename, size }) => statSync(pathOf(filename), { throwIfNoEntry: false })?.size !== size,
            );

            // One at a time, because all of them together may not fit in memory.
            for (const { id, filename } of missing) {
                const [{ data }] = await queryRunner.query(`SELECT "data" FROM "images" WHERE "id" = $1`, [id]);
                // Flushed to the disk, because soon there is no other copy.
                writeFileSync(pathOf(filename), data, { flush: true });
            }
            if (missing.length) Logger.log(`${missing.length} images written to ${IMAGE_FOLDER}.`, this.name);

            await queryRunner.query(`ALTER TABLE "images" DROP COLUMN "data"`);
        }
        await queryRunner.query(`
            ALTER TABLE "images"
                ADD COLUMN IF NOT EXISTS "width" integer,
                ADD COLUMN IF NOT EXISTS "height" integer
        `);
    }

    /** Does not bring the bytes back. The files stay on disk, which is where images are served from. */
    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "images" DROP COLUMN "width", DROP COLUMN "height"`);
        await queryRunner.query(`ALTER TABLE "images" ADD "data" bytea NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "images" ALTER COLUMN "data" DROP DEFAULT`);
    }
}
