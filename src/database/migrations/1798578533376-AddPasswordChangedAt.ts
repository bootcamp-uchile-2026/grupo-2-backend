import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPasswordChangedAt1798578533376 implements MigrationInterface {
    name = 'AddPasswordChangedAt1798578533376'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "password_changed_at" TIMESTAMP WITH TIME ZONE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "password_changed_at"`);
    }

}
