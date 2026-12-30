import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCheckoutDetails1798632570101 implements MigrationInterface {

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TYPE delivery_method AS ENUM ('HOME_DELIVERY')
        `);

        await queryRunner.query(`
            ALTER TABLE orders
            ADD COLUMN delivery_method delivery_method
            NOT NULL DEFAULT 'HOME_DELIVERY'
        `);

        await queryRunner.query(`
            ALTER TABLE order_items
            ADD COLUMN original_unit_price integer
        `);

        await queryRunner.query(`
            UPDATE order_items
            SET original_unit_price = unit_price
        `);

        await queryRunner.query(`
            ALTER TABLE order_items
            ALTER COLUMN original_unit_price SET NOT NULL
        `);

        await queryRunner.query(`
            ALTER TABLE order_items
            ADD CONSTRAINT chk_order_items_original_price
            CHECK (original_unit_price >= unit_price)
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE order_items
            DROP COLUMN original_unit_price
        `);

        await queryRunner.query(`
            ALTER TABLE orders DROP COLUMN delivery_method
        `);

        await queryRunner.query(`
            DROP TYPE delivery_method
        `);
    }
}
