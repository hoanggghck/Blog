import { MigrationInterface, QueryRunner } from 'typeorm';

/** Every user has one of these two roles. Until now only the sample data brought them, so nobody could register without it. */
export class AddRoles1798448400000 implements MigrationInterface {
    name = 'AddRoles1798448400000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            INSERT INTO "roles" ("id", "name") VALUES (1, 'admin'), (2, 'blogger')
            ON CONFLICT DO NOTHING
        `);
    }

    /** They stay, because users may have them, and the version before works with them. */
    public async down(): Promise<void> {}
}
