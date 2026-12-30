import 'dotenv/config';
import * as argon2 from 'argon2';
import dataSource from '../../typeorm.config';
import { producers, producerProfiles } from './data/producers';
import { customers } from './data/customers';
import { SeedImages } from './seed-images';
import { seedProducts } from './seed-products';
import { products } from './data/products';
import { seedTransactions } from './seed-transactions';

async function seedDemo(): Promise<void> {

    if (process.env.DEMO_SEED_ENABLED !== 'true') {
        throw new Error('La carga de datos de demostración no está habilitada.');
    }

    const password = process.env.DEMO_USERS_PASSWORD;

    if (!password) {
        throw new Error('Falta DEMO_USERS_PASSWORD.');
    }

    if (process.env.NODE_ENV === 'production' && password.length < 12) {
        throw new Error('La contraseña de demostración desplegada debe tener al menos 12 caracteres.');
    }

    const passwordHash = await argon2.hash(password, {
        type: argon2.argon2id,
    });

    const images = new SeedImages();

    await dataSource.initialize();

    try {
        await dataSource.transaction(async manager => {

            await manager.query(
                'SELECT pg_advisory_xact_lock($1)', [162140]
            );

            const users = await manager.query('SELECT id FROM users LIMIT 1');

            if (users.length > 0) {
                throw new Error('El seed requiere una base sin usuarios existentes.');
            }

            await manager.query(`
                INSERT INTO users
                    (email, password_hash, first_name, last_name, role, privacy_accepted_at)
                VALUES ($1, $2, $3, $4, 'ADMIN', NOW())
            `, [
                'admin@buenorigen.test',
                passwordHash,
                'Administrador',
                'BuenOrigen',
            ]);

            for (const producer of producers) {
                const [user] = await manager.query(`
                    INSERT INTO users
                        (email, password_hash, first_name, last_name, role, privacy_accepted_at)
                    VALUES ($1, $2, $3, $4, 'PRODUCER', NOW())
                    RETURNING id
                `, [
                    producer.email,
                    passwordHash,
                    producer.firstName,
                    producer.lastName,
                ]);

                const profileFileId = await images.save(
                    manager, `perfiles/productor-${producer.id}.png`, 'perfiles'
                );

                const extension = [4, 5].includes(producer.id) ? 'jpeg' : 'png';

                const bannerFileId = await images.save(
                    manager, `banners/productor-${producer.id}.${extension}`, 'banners'
                );

                await manager.query(`
                    UPDATE users SET profile_file_id = $1 WHERE id = $2
                `, [profileFileId, user.id]);

                await manager.query(`
                    INSERT INTO producers
                        (id, user_id, category_id, business_name, banner_file_id)
                    VALUES ($1, $2, $3, $4, $5)
                `, [
                    producer.id,
                    user.id,
                    producer.categoryId,
                    producer.businessName,
                    bannerFileId,
                ]);
            }

            for (const producer of producers) {
                const profile = producerProfiles[producer.id];

                await manager.query(`
                    UPDATE producers
                    SET short_description = $1, description = $2
                    WHERE id = $3
                `, [
                    profile.shortDescription,
                    profile.description,
                    producer.id,
                ]);

                for (const attributeId of profile.sustainabilityAttributes) {
                    await manager.query(`
                        INSERT INTO producer_sustainability_attributes
                            (producer_id, sustainability_attribute_id)
                        VALUES ($1, $2)
                    `, [producer.id, attributeId]);
                }
            }

            await seedProducts(manager, images, products);

            for (const customer of customers) {
                const [user] = await manager.query(`
                    INSERT INTO users
                        (email, password_hash, first_name, last_name, role, privacy_accepted_at)
                    VALUES ($1, $2, $3, $4, 'CUSTOMER', NOW())
                    RETURNING id
                `, [
                    customer.email,
                    passwordHash,
                    customer.firstName,
                    customer.lastName,
                ]);

                await manager.query(`
                    INSERT INTO customers (id, user_id)
                    VALUES ($1, $2)
                `, [customer.id, user.id]);

                await manager.query(`
                    INSERT INTO carts (customer_id)
                    VALUES ($1)
                `, [customer.id]);

                await manager.query(`
                    INSERT INTO green_point_movements
                        (customer_id, type, points, description)
                    VALUES ($1, 'WELCOME', 80, 'Puntos de bienvenida')
                `, [customer.id]);
            }

            await seedTransactions(manager);

            await manager.query(`
                SELECT setval(
                    pg_get_serial_sequence('producers', 'id'),
                    (SELECT MAX(id) FROM producers)
                )
            `);

            await manager.query(`
                SELECT setval(
                    pg_get_serial_sequence('customers', 'id'),
                    (SELECT MAX(id) FROM customers)
                )
            `);
        });

        console.log('Carga de demostración completada.');
    } catch (error) {
        await images.rollback();
        throw error;
    } finally {
        await dataSource.destroy();
    }
}

seedDemo().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
});
