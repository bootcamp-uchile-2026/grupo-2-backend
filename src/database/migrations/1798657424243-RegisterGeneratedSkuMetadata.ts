import { MigrationInterface, QueryRunner } from 'typeorm';

export class RegisterGeneratedSkuMetadata1798657424243 implements MigrationInterface {

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            INSERT INTO typeorm_metadata
                ("type", "database", "schema", "table", "name", "value")
            VALUES (
                'GENERATED_COLUMN',
                current_database(),
                'public',
                'product_variants',
                'sku',
                $1
            )
        `, ["'BO-' || LPAD(product_id::text, GREATEST(6, LENGTH(product_id::text)), '0') || '-' || LPAD(id::text, GREATEST(6, LENGTH(id::text)), '0')"]);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DELETE FROM typeorm_metadata
            WHERE "type" = 'GENERATED_COLUMN'
                AND "database" = current_database()
                AND "schema" = 'public'
                AND "table" = 'product_variants'
                AND "name" = 'sku'
        `);
    }
}
