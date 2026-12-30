import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateProductPublicationStatus1798598069474 implements MigrationInterface {

    async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            CREATE TYPE product_publication_status_enum AS ENUM (
                'DRAFT', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'
            )
        `);

        await queryRunner.query(`
            ALTER TABLE products
            ADD COLUMN publication_status product_publication_status_enum,
            ADD COLUMN deleted_at timestamptz
        `);

        await queryRunner.query(`
            UPDATE products
            SET publication_status = CASE
                WHEN is_active = true THEN 'PUBLISHED'::product_publication_status_enum
                ELSE 'UNPUBLISHED'::product_publication_status_enum
            END
        `);

        await queryRunner.query(`
            ALTER TABLE products
            ALTER COLUMN publication_status SET NOT NULL,
            ALTER COLUMN publication_status SET DEFAULT 'PUBLISHED',
            DROP COLUMN is_active
        `);

        await queryRunner.query(`
            ALTER TABLE products
            ALTER COLUMN category_id DROP NOT NULL,
            ALTER COLUMN name DROP NOT NULL,
            ALTER COLUMN description DROP NOT NULL,
            ALTER COLUMN price DROP NOT NULL,
            ALTER COLUMN stock DROP NOT NULL,
            ALTER COLUMN co2_avoided DROP NOT NULL
        `);

        await queryRunner.query(`
            ALTER TABLE products
            ADD CONSTRAINT chk_products_publication_requirements
            CHECK (
                publication_status = 'DRAFT' OR (
                    category_id IS NOT NULL
                    AND name IS NOT NULL
                    AND length(btrim(name)) > 0
                    AND description IS NOT NULL
                    AND length(btrim(description)) > 0
                    AND price IS NOT NULL
                    AND stock IS NOT NULL
                    AND co2_avoided IS NOT NULL
                )
            )
        `);

        await queryRunner.query(`
            ALTER TABLE products DROP CONSTRAINT chk_products_offer,
            ADD CONSTRAINT chk_products_offer CHECK (
                (
                    offer_price IS NULL
                    AND offer_start_at IS NULL
                    AND offer_end_at IS NULL
                ) OR (
                    offer_price IS NOT NULL
                    AND offer_start_at IS NOT NULL
                    AND offer_end_at IS NOT NULL
                    AND offer_price > 0
                    AND price IS NOT NULL
                    AND offer_price < price
                    AND offer_end_at > offer_start_at
                )
            )
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {

        const result = await queryRunner.query(`
            SELECT COUNT(*) AS count
            FROM products
            WHERE publication_status IN ('DRAFT', 'ARCHIVED')
               OR deleted_at IS NOT NULL
        `);

        if (Number(result[0].count) > 0) {
            throw new Error('Cannot revert product publication status without losing information.');
        }

        await queryRunner.query(`
            ALTER TABLE products
            ADD COLUMN is_active boolean NOT NULL DEFAULT true
        `);

        await queryRunner.query(`
            UPDATE products
            SET is_active = (publication_status = 'PUBLISHED')
        `);

        await queryRunner.query(`
            ALTER TABLE products
            DROP CONSTRAINT chk_products_publication_requirements,
            ALTER COLUMN category_id SET NOT NULL,
            ALTER COLUMN name SET NOT NULL,
            ALTER COLUMN description SET NOT NULL,
            ALTER COLUMN price SET NOT NULL,
            ALTER COLUMN stock SET NOT NULL,
            ALTER COLUMN co2_avoided SET NOT NULL
        `);

        await queryRunner.query(`
            ALTER TABLE products DROP CONSTRAINT chk_products_offer,
            ADD CONSTRAINT chk_products_offer CHECK (
                (
                    offer_price IS NULL
                    AND offer_start_at IS NULL
                    AND offer_end_at IS NULL
                ) OR (
                    offer_price IS NOT NULL
                    AND offer_start_at IS NOT NULL
                    AND offer_end_at IS NOT NULL
                    AND offer_price > 0
                    AND offer_price < price
                    AND offer_end_at > offer_start_at
                )
            )
        `);

        await queryRunner.query(`
            ALTER TABLE products
            DROP COLUMN publication_status,
            DROP COLUMN deleted_at
        `);

        await queryRunner.query(`
            DROP TYPE product_publication_status_enum
        `);
    }
}
