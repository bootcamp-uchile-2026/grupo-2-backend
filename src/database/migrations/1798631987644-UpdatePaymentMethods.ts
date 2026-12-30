import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdatePaymentMethods1798631987644 implements MigrationInterface {

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TYPE payment_method RENAME TO payment_method_old
        `);

        await queryRunner.query(`
            CREATE TYPE payment_method AS ENUM ('WEBPAY', 'PAYPAL')
        `);

        await queryRunner.query(`
            ALTER TABLE orders
            ALTER COLUMN payment_method TYPE payment_method
            USING ('WEBPAY'::payment_method)
        `);

        await queryRunner.query(`
            DROP TYPE payment_method_old
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM orders) THEN
                    RAISE EXCEPTION
                        'No se pueden recuperar los metodos de pago originales.';
                END IF;
            END $$;
        `);

        await queryRunner.query(`
            ALTER TYPE payment_method RENAME TO payment_method_old
        `);

        await queryRunner.query(`
            CREATE TYPE payment_method AS ENUM (
                'DEBIT_CARD', 'CREDIT_CARD', 'BANK_TRANSFER'
            )
        `);

        await queryRunner.query(`
            ALTER TABLE orders
            ALTER COLUMN payment_method TYPE payment_method
            USING payment_method::text::payment_method
        `);

        await queryRunner.query(`
            DROP TYPE payment_method_old
        `);
    }
}
