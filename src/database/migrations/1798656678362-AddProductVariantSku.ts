import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductVariantSku1798656678362 implements MigrationInterface {

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE product_variants
            ADD COLUMN sku varchar(30)
            GENERATED ALWAYS AS (
                'BO-' ||
                LPAD(product_id::text, GREATEST(6, LENGTH(product_id::text)), '0') ||
                '-' ||
                LPAD(id::text, GREATEST(6, LENGTH(id::text)), '0')
            ) STORED NOT NULL
        `);

        await queryRunner.query(`
            ALTER TABLE product_variants
            ADD CONSTRAINT uq_product_variants_sku UNIQUE (sku)
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE product_variants
            DROP CONSTRAINT uq_product_variants_sku
        `);

        await queryRunner.query(`
            ALTER TABLE product_variants DROP COLUMN sku
        `);
    }
}
