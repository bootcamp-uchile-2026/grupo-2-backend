import { EntityManager } from 'typeorm';
import { SeedImages } from './seed-images';

export interface DemoProduct {
    name: string;
    producerId: number;
    categoryId: number;
    description: string;
    price: number;
    co2Avoided: number;
    offerPrice?: number;
    isFeatured?: boolean;
    publicationStatus?: 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED';
    productionProcess?: string;
    materials?: string[];
    sustainabilityAttributes?: number[];
    details?: Record<string, string | number | null>;
    images: string[];
    variants: {
        size?: string;
        color?: string;
        stock: number;
    }[];
}

export async function seedProducts(
    manager: EntityManager,
    images: SeedImages,
    products: DemoProduct[],
): Promise<void> {

    for (const product of products) {

        if (!product.name.trim() || !product.description.trim()) {
            throw new Error('Producto sin nombre o descripcion.');
        }

        if (!Number.isInteger(product.price) || product.price <= 0) {
            throw new Error(`Precio invalido: ${product.name}`);
        }

        if (!Number.isFinite(product.co2Avoided) || product.co2Avoided < 0) {
            throw new Error(`CO2 invalido: ${product.name}`);
        }

        if (product.offerPrice !== undefined &&
            (!Number.isInteger(product.offerPrice) ||
            product.offerPrice <= 0 ||
            product.offerPrice >= product.price)) {
            throw new Error(`Oferta invalida: ${product.name}`);
        }

        if (!product.images.length || !product.variants.length) {
            throw new Error(`Producto sin imagenes o variantes: ${product.name}`);
        }

        const combinations = new Set<string>();

        for (const variant of product.variants) {
            if (!Number.isInteger(variant.stock) || variant.stock < 0) {
                throw new Error(`Stock invalido: ${product.name}`);
            }

            const key = JSON.stringify([
                variant.size?.trim().toLowerCase() ?? null,
                variant.color?.trim().toLowerCase() ?? null,
            ]);

            if (combinations.has(key)) {
                throw new Error(`Variante duplicada: ${product.name}`);
            }

            combinations.add(key);
        }

        const materials = (product.materials ?? []).map(
            material => material.trim().toLowerCase()
        );

        if (materials.some(material => !material) ||
            new Set(materials).size !== materials.length) {
            throw new Error(`Materiales invalidos: ${product.name}`);
        }

        const [saved] = await manager.query(`
            INSERT INTO products (
                producer_id, category_id, name,
                description, price, co2_avoided,
                production_process, publication_status,
                is_featured, offer_price,
                offer_start_at, offer_end_at
            )
            VALUES (
                $1, $2, $3, $4, $5, $6, $7,
                $10, $8, $9::integer,
                CASE WHEN $9::integer IS NULL THEN NULL ELSE NOW() END,
                CASE WHEN $9::integer IS NULL THEN NULL ELSE NOW() + INTERVAL '30 days' END
            )
            RETURNING id
        `, [
            product.producerId,
            product.categoryId,
            product.name,
            product.description,
            product.price,
            product.co2Avoided,
            product.productionProcess ?? null,
            product.isFeatured ?? false,
            product.offerPrice ?? null,
            product.publicationStatus ?? 'PUBLISHED',
        ]);

        const detailTables: Record<number, string> = {
            1: 'food_details',
            2: 'personal_care_details',
            3: 'garden_details',
            4: 'home_cleaning_details',
            5: 'wellness_details',
            7: 'pet_details',
            8: 'craft_details',
        };

        const allowedColumns: Record<number, string[]> = {
            1: ['weight_g', 'ingredients', 'allergens', 'expiration_date'],
            2: ['volume_ml', 'ingredients', 'skin_type'],
            3: ['height_cm', 'width_cm', 'depth_cm', 'weight_g', 'usage_type'],
            4: ['volume_ml', 'composition', 'application_surface'],
            5: ['fragrance', 'volume_ml', 'duration_hours', 'format'],
            7: ['pet_type', 'weight_g'],
            8: ['height_cm', 'width_cm', 'depth_cm', 'weight_g'],
        };

        if (product.details && detailTables[product.categoryId]) {
            const columns = Object.keys(product.details);
            const values = Object.values(product.details);

            if (!columns.every(column => allowedColumns[product.categoryId].includes(column))) {
                throw new Error(`Detalle no permitido: ${product.name}`);
            }

            if (columns.length > 0) {
                const placeholders = values.map((_, index) => `$${index + 2}`);

                await manager.query(
                    `INSERT INTO ${detailTables[product.categoryId]}
                    (product_id, ${columns.join(', ')})
                    VALUES ($1, ${placeholders.join(', ')})`,
                    [saved.id, ...values]
                );
            }
        }

        for (const variant of product.variants) {
            await manager.query(`
                INSERT INTO product_variants (
                    product_id, size, color, stock, is_active
                )
                VALUES ($1, $2, $3, $4, TRUE)
            `, [
                saved.id,
                variant.size ?? null,
                variant.color ?? null,
                variant.stock,
            ]);
        }

        for (const [index, material] of (product.materials ?? []).entries()) {
            await manager.query(`
                INSERT INTO product_materials (
                    product_id, name, display_order
                )
                VALUES ($1, $2, $3)
            `, [saved.id, material, index + 1]);
        }

        for (const attributeId of product.sustainabilityAttributes ?? []) {
            await manager.query(`
                INSERT INTO product_sustainability_attributes (
                    product_id, sustainability_attribute_id
                )
                VALUES ($1, $2)
            `, [saved.id, attributeId]);
        }

        for (const [index, path] of product.images.entries()) {

            const fileId = await images.save(
                manager, `productos/${path}`, 'productos'
            );

            await manager.query(`
                INSERT INTO product_images (
                    product_id, file_id, display_order, is_primary
                )
                VALUES ($1, $2, $3, $4)
            `, [saved.id, fileId, index + 1, index === 0]);
        }
    }
}
