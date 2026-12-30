import { StockNotificationEntity, StockNotificationStatus } from '../models/stock-notification.entity';
import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { ProductVariantEntity } from '../models/product-variant.entity';
import { ProductEntity, ProductPublicationStatus } from '../models/product.entity';
import { OrderItemEntity } from '../models/order-item.entity';
import { CartItemEntity } from '../models/cart-item.entity';
import { UpdateProductVariantDto } from '../dto/update-product-variant.dto';
import { ProductVariantDto } from '../dto/product-variant.dto';

@Injectable()
export class ProductVariantsService {

    constructor(private readonly dataSource: DataSource) {}

    async findAll(productId: number, managed: boolean = false, manager: EntityManager = this.dataSource.manager): Promise<ProductVariantEntity[]> {

        return manager.find(ProductVariantEntity, {
            where: managed ? { productId } : { productId, isActive: true },
            order: { id: 'ASC' },
        });
    }

    async resolveVariant(productId: number, variantId: number | undefined, manager: EntityManager): Promise<ProductVariantEntity> {

        const variants = await this.findAll(productId, false, manager);

        if (variantId === undefined) {

            if (variants.length !== 1) {
                throw new BadRequestException('Debe seleccionar una variante del producto.');
            }

            return variants[0];
        }

        const variant = variants.find(item => item.id === variantId);

        if (!variant) {
            throw new BadRequestException('La variante seleccionada no pertenece al producto o no está activa.');
        }

        return variant;
    }

    async populateStock(products: ProductEntity[], manager: EntityManager = this.dataSource.manager): Promise<void> {

        if (products.length === 0) {
            return;
        }

        const rows = await manager.createQueryBuilder(ProductVariantEntity, 'variant')
            .select('variant.productId', 'productId')
            .addSelect('COUNT(*)', 'variantCount')
            .addSelect('COALESCE(SUM(CASE WHEN variant.is_active THEN variant.stock ELSE 0 END), 0)', 'stock')
            .where('variant.productId IN (:...productIds)', {
                productIds: products.map(product => product.id),
            })
            .groupBy('variant.productId')
            .getRawMany<{ productId: number; variantCount: string; stock: string }>();

        const stockMap = new Map(rows.map(row => [
            Number(row.productId), Number(row.stock),
        ]));

        for (const product of products) {
            product.stock = stockMap.get(product.id) ??
                (product.publicationStatus === ProductPublicationStatus.DRAFT ? null : 0);
        }
    }

    stockExpression(productAlias: string = 'product'): string {

        return `(SELECT COALESCE(SUM(pv.stock), 0)
            FROM product_variants pv
            WHERE pv.product_id = ${productAlias}.id
            AND pv.is_active = true)`;
    }

    async findDtos(product: ProductEntity, managed: boolean = false): Promise<ProductVariantDto[]> {

        const variants = await this.findAll(product.id, managed);

        return variants.map(variant => ({
            id: variant.id,
            sku: variant.sku,
            productId: variant.productId,
            size: variant.size,
            color: variant.color,
            stock: variant.stock,
            isActive: variant.isActive,
            available: variant.isActive &&
                variant.stock > 0 &&
                product.publicationStatus === ProductPublicationStatus.PUBLISHED &&
                product.deletedAt === null,
        }));
    }

    async saveVariants(product: ProductEntity, changes: UpdateProductVariantDto[], manager: EntityManager): Promise<void> {

        const existing = await this.findAll(product.id, true, manager);
        const variants = [...existing];
        const modified: ProductVariantEntity[] = [];
        const processedIds = new Set<number>();

        for (const change of changes) {

            let variant: ProductVariantEntity;

            if (change.id !== undefined) {

                if (processedIds.has(change.id)) {
                    throw new BadRequestException('No se pueden repetir identificadores de variantes.');
                }

                processedIds.add(change.id);

                const found = existing.find(item => item.id === change.id);

                if (!found) {
                    throw new BadRequestException('La variante no pertenece al producto.');
                }

                variant = found;

                const nextSize = change.size === undefined
                    ? variant.size : this.normalize(change.size);

                const nextColor = change.color === undefined
                    ? variant.color : this.normalize(change.color);

                if (nextSize !== variant.size || nextColor !== variant.color) {

                    const hasOrders = await manager.exists(OrderItemEntity, {
                        where: { productVariantId: variant.id },
                    });

                    const hasCarts = await manager.exists(CartItemEntity, {
                        where: { productVariantId: variant.id },
                    });

                    const hasNotifications = await manager.exists(StockNotificationEntity, {
                        where: {
                            productVariantId: variant.id,
                            status: StockNotificationStatus.PENDING,
                        },
                    });

                    if (hasOrders || hasCarts || hasNotifications) {
                        throw new ConflictException('No se puede modificar la talla o el color de una variante utilizada en carritos, pedidos o solicitudes de notificacion pendientes.');
                    }
                }

                variant.size = nextSize;
                variant.color = nextColor;

                if (change.stock !== undefined) {
                    variant.stock = change.stock;
                }

                if (change.isActive !== undefined) {
                    variant.isActive = change.isActive;
                }

            } else {

                if (change.stock === undefined) {
                    throw new BadRequestException('El stock es obligatorio al crear una variante.');
                }

                variant = manager.create(ProductVariantEntity, {
                    productId: product.id,
                    size: this.normalize(change.size),
                    color: this.normalize(change.color),
                    stock: change.stock,
                    isActive: change.isActive ?? true,
                    createdAt: new Date(),
                });

                variants.push(variant);
            }

            variant.updatedAt = new Date();
            modified.push(variant);
        }

        if (variants.length > 100) {
            throw new BadRequestException('Un producto no puede tener más de 100 variantes.');
        }

        this.validateCombinations(variants);
        this.calculateStock(variants);
        this.validateActiveVariants(product, variants);

        if (modified.length > 0) {
            await manager.save(ProductVariantEntity, modified);
        }
    }

    async saveSimpleStock(product: ProductEntity, stock: number, manager: EntityManager): Promise<void> {

        const variants = await this.findAll(product.id, true, manager);

        if (variants.length === 0) {
            await this.saveVariants(product, [{ stock }], manager);
            return;
        }

        if (variants.length !== 1 || variants[0].size !== null || variants[0].color !== null) {
            throw new BadRequestException('Debe actualizar el stock mediante las variantes del producto.');
        }

        await this.saveVariants(product, [{
            id: variants[0].id,
            stock,
        }], manager);
    }

    validateActiveVariants(product: ProductEntity, variants: ProductVariantEntity[]): void {

        if (product.publicationStatus === ProductPublicationStatus.PUBLISHED &&
            !variants.some(variant => variant.isActive)) {

            throw new ConflictException('El producto debe tener al menos una variante activa.');
        }
    }

    calculateStock(variants: ProductVariantEntity[]): number {

        const stock = variants
            .filter(variant => variant.isActive)
            .reduce((total, variant) => total + variant.stock, 0);

        if (stock > 2147483647) {
            throw new ConflictException('El stock total supera el máximo permitido.');
        }

        return stock;
    }

    async restock(productId: number, variantId: number, quantity: number, manager: EntityManager, now: Date): Promise<void> {

        const variants = await this.findAll(productId, true, manager);
        const variant = variants.find(item => item.id === variantId);

        if (!variant) {
            throw new ConflictException('La variante original no existe.');
        }

        if (variant.stock + quantity > 2147483647) {
            throw new ConflictException('La reposición supera el stock máximo permitido.');
        }

        variant.stock += quantity;

        this.calculateStock(variants);

        variant.updatedAt = now;

        await manager.save(ProductVariantEntity, variant);

        await manager.update(ProductEntity, productId, {
            updatedAt: now,
        });
    }

    private validateCombinations(variants: ProductVariantEntity[]): void {

        const combinations = variants.map(variant => JSON.stringify([
            variant.size?.toLowerCase() ?? null,
            variant.color?.toLowerCase() ?? null,
        ]));

        if (new Set(combinations).size !== combinations.length) {
            throw new ConflictException('Existen combinaciones duplicadas de talla y color.');
        }
    }

    private normalize(value?: string | null): string | null {

        if (value === undefined || value === null) {
            return null;
        }

        const normalized = value.trim().normalize('NFC');

        if (!normalized) {
            throw new BadRequestException('La talla y el color no pueden estar vacíos.');
        }

        return normalized;
    }
}
