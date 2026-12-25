import { MigrationInterface, QueryRunner } from 'typeorm';

/** Likes were kept in Redis only. `npm run db:import-likes` brings the old ones over. */
export class AddBlogLikes1798181836820 implements MigrationInterface {
    name = 'AddBlogLikes1798181836820';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "blog_likes" (
                "blogId" integer NOT NULL,
                "userId" integer NOT NULL,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_562b29e40a6f7c4ebc3e4f5feaf" PRIMARY KEY ("blogId", "userId"),
                CONSTRAINT "FK_7bcacc0bdda9cebe542d5664b01" FOREIGN KEY ("blogId") REFERENCES "blogs"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
                CONSTRAINT "FK_26aab4d17339481b1058f98b215" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
            )
        `);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_7f036a43afb5d20bb90ae3fe1b" ON "blog_likes" ("createdAt")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "blog_likes"`);
    }
}
