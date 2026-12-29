import { MigrationInterface, QueryRunner } from "typeorm";

export class AddGoogleAuthentication1798582577243 implements MigrationInterface {
    name = 'AddGoogleAuthentication1798582577243'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "google_sub" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "UQ_68b61ba0fb359b93b517cf1073d" UNIQUE ("google_sub")`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "chk_users_google_role" CHECK ("google_sub" IS NULL OR "role" = 'CUSTOMER')`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "chk_users_auth_credentials" CHECK ("password_hash" IS NOT NULL OR "google_sub" IS NOT NULL)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "chk_users_auth_credentials"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "chk_users_google_role"`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password_hash" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "UQ_68b61ba0fb359b93b517cf1073d"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "google_sub"`);
    }

}
