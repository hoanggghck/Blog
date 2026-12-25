import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Emails are looked up in lower case. If the emails of several accounts differ only in capital letters, one account gets
 * the lower-case email. The others can sign in again when an admin gives them another email.
 */
export class LowercaseEmails1798170324975 implements MigrationInterface {
    name = 'LowercaseEmails1798170324975';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            UPDATE "users" SET "email" = lower("email")
            WHERE "email" <> lower("email") AND NOT EXISTS (
                SELECT 1 FROM "users" "other"
                WHERE lower("other"."email") = lower("users"."email")
                    AND ("other"."email" = lower("other"."email") OR "other"."id" < "users"."id")
            )
        `);
    }

    /** The old spelling is not kept, and the version before works with the new one. */
    public async down(): Promise<void> {}
}
