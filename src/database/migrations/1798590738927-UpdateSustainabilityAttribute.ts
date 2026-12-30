import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateSustainabilityAttribute1798590738927 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            CREATE TYPE sustainability_classification_enum AS ENUM (
                'ENVIRONMENTAL', 'COMPOSITION', 'ETHICAL'
            )
        `);

        await queryRunner.query(`
            ALTER TABLE sustainability_attributes
            ADD COLUMN classification sustainability_classification_enum,
            ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true
        `);

        await queryRunner.query(`
            UPDATE sustainability_attributes
            SET classification = CASE
                WHEN name IN ('Vegano', 'Libre de crueldad animal')
                    THEN 'ETHICAL'
                WHEN name = 'Libre de plástico'
                    THEN 'COMPOSITION'
                ELSE 'ENVIRONMENTAL'
            END::sustainability_classification_enum
        `);

        await queryRunner.query(`
            ALTER TABLE sustainability_attributes
            ALTER COLUMN classification SET NOT NULL
        `);

        await queryRunner.query(`
            UPDATE sustainability_attributes
            SET name = 'Cruelty-Free'
            WHERE name = 'Libre de crueldad animal'
        `);

        await queryRunner.query(`
            UPDATE sustainability_attributes
            SET name = 'Orgánico',
                description = 'Producto elaborado mediante prácticas de producción orgánica.'
            WHERE name = 'Orgánico certificado'
        `);

        await queryRunner.query(`
            UPDATE sustainability_attributes
            SET name = 'Compostable',
                description = 'Producto o material que puede transformarse en compost bajo condiciones adecuadas.'
            WHERE name = 'Compostable certificado'
        `);

        await queryRunner.query(`
            INSERT INTO sustainability_attributes (name, description, classification)
            VALUES
                ('Biodegradable', 'Producto o material que puede descomponerse mediante procesos biológicos.', 'ENVIRONMENTAL'),
                ('Ingredientes Naturales', 'Producto elaborado con ingredientes de origen natural.', 'COMPOSITION'),
                ('Envase Reciclable', 'Producto cuyo envase puede incorporarse a procesos de reciclaje.', 'COMPOSITION'),
                ('Comercio Justo', 'Producto elaborado y comercializado bajo prácticas de comercio justo.', 'ETHICAL')
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1
                    FROM product_sustainability_attributes psa
                    INNER JOIN sustainability_attributes sa
                        ON sa.id = psa.sustainability_attribute_id
                    WHERE sa.name IN (
                        'Biodegradable',
                        'Ingredientes Naturales',
                        'Envase Reciclable',
                        'Comercio Justo',
                        'Orgánico',
                        'Compostable'
                    )
                ) THEN
                    RAISE EXCEPTION 'Existen asociaciones que requieren revisión antes de revertir esta migración';
                END IF;
            END $$;
        `);

        await queryRunner.query(`
            DELETE FROM sustainability_attributes
            WHERE name IN (
                'Biodegradable',
                'Ingredientes Naturales',
                'Envase Reciclable',
                'Comercio Justo'
            )
        `);

        await queryRunner.query(`
            UPDATE sustainability_attributes
            SET name = 'Libre de crueldad animal'
            WHERE name = 'Cruelty-Free'
        `);

        await queryRunner.query(`
            UPDATE sustainability_attributes
            SET name = 'Orgánico certificado',
                description = 'Producto que cuenta con certificación orgánica.'
            WHERE name = 'Orgánico'
        `);

        await queryRunner.query(`
            UPDATE sustainability_attributes
            SET name = 'Compostable certificado',
                description = 'Producto que cuenta con certificación de compostabilidad.'
            WHERE name = 'Compostable'
        `);

        await queryRunner.query(`
            ALTER TABLE sustainability_attributes
            DROP COLUMN is_active,
            DROP COLUMN classification
        `);

        await queryRunner.query(`
            DROP TYPE sustainability_classification_enum
        `);
    }
}
