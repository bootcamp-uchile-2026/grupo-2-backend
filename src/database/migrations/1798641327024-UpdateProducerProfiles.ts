import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateProducerProfiles1798641327024 implements MigrationInterface {

    name = 'UpdateProducerProfiles1798641327024';

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            ALTER TABLE producers
                ADD COLUMN category_id integer,
                ADD COLUMN instagram_url varchar(500),
                ADD COLUMN facebook_url varchar(500),
                ADD COLUMN video_url varchar(500),
                ADD COLUMN video_description text,
                ADD COLUMN short_description varchar(300)
        `);

        await queryRunner.query(`
            ALTER TABLE producers
            ADD CONSTRAINT fk_producers_category
            FOREIGN KEY (category_id)
            REFERENCES categories(id)
            ON DELETE RESTRICT
        `);

        await queryRunner.query(`
            UPDATE producers p
            SET category_id = catalog.category_id
            FROM (
                SELECT producer_id, MIN(category_id) AS category_id
                FROM products
                WHERE category_id IS NOT NULL
                  AND deleted_at IS NULL
                GROUP BY producer_id
                HAVING COUNT(DISTINCT category_id) = 1
            ) catalog
            WHERE p.id = catalog.producer_id
        `);

        await queryRunner.query(`
            ALTER TABLE products
            ADD COLUMN is_featured boolean NOT NULL DEFAULT false
        `);

        await queryRunner.query(`
            CREATE TYPE sustainability_scope_enum
            AS ENUM ('PRODUCT', 'PRODUCER', 'BOTH')
        `);

        await queryRunner.query(`
            ALTER TABLE sustainability_attributes
            ADD COLUMN scope sustainability_scope_enum
            NOT NULL DEFAULT 'PRODUCT'
        `);

        await queryRunner.query(`
            CREATE TABLE producer_sustainability_attributes (
                producer_id integer NOT NULL,
                sustainability_attribute_id integer NOT NULL,

                CONSTRAINT pk_producer_sustainability_attributes
                    PRIMARY KEY (producer_id, sustainability_attribute_id),

                CONSTRAINT fk_producer_sustainability_producer
                    FOREIGN KEY (producer_id)
                    REFERENCES producers(id)
                    ON DELETE CASCADE,

                CONSTRAINT fk_producer_sustainability_attribute
                    FOREIGN KEY (sustainability_attribute_id)
                    REFERENCES sustainability_attributes(id)
                    ON DELETE CASCADE
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            DROP TABLE producer_sustainability_attributes
        `);

        await queryRunner.query(`
            ALTER TABLE sustainability_attributes
            DROP COLUMN scope
        `);

        await queryRunner.query(`
            DROP TYPE sustainability_scope_enum
        `);

        await queryRunner.query(`
            ALTER TABLE products
            DROP COLUMN is_featured
        `);

        await queryRunner.query(`
            ALTER TABLE producers
                DROP CONSTRAINT fk_producers_category,
                DROP COLUMN category_id,
                DROP COLUMN instagram_url,
                DROP COLUMN facebook_url,
                DROP COLUMN video_url,
                DROP COLUMN video_description,
                DROP COLUMN short_description
        `);
    }
}
