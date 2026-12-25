import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * For lists of posts and comments, and for deleting a category, a tag or a user.
 *
 * A version from before migrations drops these indexes and `images.ownerId` when it opens the database. To repair that,
 * delete the rows of the first two migrations from the `migrations` table and restart. "IF NOT EXISTS" allows it.
 */
export class AddListIndexes1798096900595 implements MigrationInterface {
    name = 'AddListIndexes1798096900595';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_05aa4239904d894452e339e513" ON "blogs" ("authorId")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_8c937e1b5e2c1269689bcf1138" ON "blogs" ("categoryId")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_e47fc2b27ef4b17e6d43a93c09" ON "blogs" ("tagId")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_4f811e9c51fa6353b557dec2f3" ON "blogs" ("status", "createdAt")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_6606e50d3a1b4a5fe6b301c9c8" ON "comments" ("blogId", "createdAt")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_6606e50d3a1b4a5fe6b301c9c8"`);
        await queryRunner.query(`DROP INDEX "IDX_4f811e9c51fa6353b557dec2f3"`);
        await queryRunner.query(`DROP INDEX "IDX_e47fc2b27ef4b17e6d43a93c09"`);
        await queryRunner.query(`DROP INDEX "IDX_8c937e1b5e2c1269689bcf1138"`);
        await queryRunner.query(`DROP INDEX "IDX_05aa4239904d894452e339e513"`);
    }
}
