import { MigrationInterface, QueryRunner } from 'typeorm';

export class InsertMasterData1798660211843 implements MigrationInterface {

    async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            INSERT INTO categories (name, description)
            VALUES
                ('Alimentos', 'Productos alimenticios artesanales y sustentables.'),
                ('Cuidado Personal', 'Productos de higiene y cuidado personal.'),
                ('Huerto y Jardinería', 'Productos para el cultivo y la jardinería.'),
                ('Limpieza del Hogar', 'Productos y accesorios para la limpieza del hogar.'),
                ('Aromas y Bienestar', 'Productos de aromaterapia y bienestar personal.'),
                ('Ropa y Accesorios', 'Prendas de vestir y accesorios sustentables.'),
                ('Mascotas', 'Productos y accesorios para mascotas.'),
                ('Decoración y Artesanías', 'Productos decorativos y artesanales.')
        `);

        await queryRunner.query(`
            INSERT INTO sustainability_attributes
                (name, classification, scope)
            VALUES
                ('Vegano', 'ETHICAL', 'PRODUCT'),
                ('Cruelty-Free', 'ETHICAL', 'BOTH'),
                ('Reciclado', 'ENVIRONMENTAL', 'PRODUCT'),
                ('Reutilizable', 'ENVIRONMENTAL', 'PRODUCT'),
                ('Libre de plástico', 'COMPOSITION', 'BOTH'),
                ('Orgánico', 'ENVIRONMENTAL', 'PRODUCT'),
                ('Compostable', 'ENVIRONMENTAL', 'PRODUCT'),
                ('Biodegradable', 'ENVIRONMENTAL', 'PRODUCT'),
                ('Ingredientes Naturales', 'COMPOSITION', 'PRODUCT'),
                ('Envase Reciclable', 'COMPOSITION', 'PRODUCT'),
                ('Comercio Justo', 'ETHICAL', 'BOTH')
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DELETE FROM sustainability_attributes
            WHERE name IN (
                'Vegano', 'Cruelty-Free', 'Reciclado',
                'Reutilizable', 'Libre de plástico', 'Orgánico',
                'Compostable', 'Biodegradable',
                'Ingredientes Naturales', 'Envase Reciclable',
                'Comercio Justo'
            )
        `);

        await queryRunner.query(`
            DELETE FROM categories
            WHERE name IN (
                'Alimentos', 'Cuidado Personal',
                'Huerto y Jardinería', 'Limpieza del Hogar',
                'Aromas y Bienestar', 'Ropa y Accesorios',
                'Mascotas', 'Decoración y Artesanías'
            )
        `);
    }
}
