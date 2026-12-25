import { Logger } from '@nestjs/common';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { basename, join } from 'path';
import { MigrationInterface, QueryRunner } from 'typeorm';

import { IMAGE_FOLDER } from 'src/common/constant/image-folder';

/** The table also had the bytes of every image. This writes those that are missing on disk, before it deletes them. */
export class KeepImagesOnDisk1798182318186 implements MigrationInterface {
    name = 'KeepImagesOnDisk1798182318186';

    public async up(queryRunner: QueryRunner): Promise<void> {
        if (await queryRunner.hasColumn('images', 'data')) {
            mkdirSync(IMAGE_FOLDER, { recursive: true });
            const images: { id: number; filename: string }[] = await queryRunner.query(`SELECT "id", "filename" FROM "images"`);
            const missing = images.filter(({ filename }) => !existsSync(join(IMAGE_FOLDER, basename(filename))));

            // One at a time, because all of them together may not fit in memory.
            for (const { id, filename } of missing) {
                const [{ data }] = await queryRunner.query(`SELECT "data" FROM "images" WHERE "id" = $1`, [id]);
                writeFileSync(join(IMAGE_FOLDER, basename(filename)), data);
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
