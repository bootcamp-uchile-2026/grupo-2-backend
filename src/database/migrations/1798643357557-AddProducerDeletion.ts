import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProducerDeletion1798643357557 implements MigrationInterface {

    name = 'AddProducerDeletion1798643357557';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE producers
            ADD COLUMN deleted_at timestamptz
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE producers
            DROP COLUMN deleted_at
        `);
    }
}
