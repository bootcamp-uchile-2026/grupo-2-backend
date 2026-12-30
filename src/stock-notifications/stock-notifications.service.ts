import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager, IsNull, QueryFailedError } from 'typeorm';
import { CustomersService } from '../customers/customers.service';
import { ProductEntity, ProductPublicationStatus } from '../models/product.entity';
import { ProductVariantEntity } from '../models/product-variant.entity';
import { UserRole } from '../models/user.entity';
import { StockNotificationEntity, StockNotificationStatus } from '../models/stock-notification.entity';
import { CreateStockNotificationDto } from '../dto/create-stock-notification.dto';
import { StockNotificationQueryDto } from '../dto/stock-notification-query.dto';
import { StockNotificationResponseDto } from '../dto/stock-notification-response.dto';
import { StockNotificationPageDto } from '../dto/stock-notification-page.dto';

@Injectable()
export class StockNotificationsService {

    constructor(
        private readonly dataSource: DataSource,
        private readonly customersService: CustomersService,
    ) {}

    async create(customerId: number, dto: CreateStockNotificationDto, userId: number): Promise<StockNotificationResponseDto> {

        this.validateId(customerId);

        await this.customersService.validateOwnership(customerId, userId, true);

        try {
            return await this.dataSource.transaction(async manager => {

                await this.customersService.validateOwnership(customerId, userId, true, manager);

                const product = await this.findPublishedProduct(dto.productId, manager);

                const variants = await manager.find(ProductVariantEntity, {
                    where: { productId: product.id, isActive: true },
                });

                const variant = dto.variantId === undefined
                    ? null
                    : variants.find(item => item.id === dto.variantId);

                if (dto.variantId !== undefined && !variant) {
                    throw new NotFoundException('Variante activa no encontrada.');
                }

                const stock = variant
                    ? variant.stock
                    : variants.reduce((total, item) => total + item.stock, 0);

                if (stock > 0) {
                    throw new ConflictException('El producto o variante tiene stock disponible.');
                }

                const existing = await manager.findOne(StockNotificationEntity, {
                    where: {
                        customerId,
                        productId: product.id,
                        productVariantId: variant ? variant.id : IsNull(),
                        status: StockNotificationStatus.PENDING,
                    },
                });

                if (existing) {
                    throw new ConflictException('Ya existe una solicitud de notificación pendiente.');
                }

                const notification = await manager.save(StockNotificationEntity, {
                    customerId,
                    productId: product.id,
                    productVariantId: variant?.id ?? null,
                    status: StockNotificationStatus.PENDING,
                    createdAt: new Date(),
                    notifiedAt: null,
                    cancelledAt: null,
                });

                return this.toResponse(notification, product, variant ?? null);
            });

        } catch (error) {

            if (error instanceof QueryFailedError &&
                error.driverError.code === '23505' &&
                error.driverError.constraint === 'uq_stock_notifications_pending') {
                throw new ConflictException('Ya existe una solicitud de notificación pendiente.');
            }

            throw error;
        }
    }

    async findAll(customerId: number, query: StockNotificationQueryDto, userId: number): Promise<StockNotificationPageDto> {

        this.validateId(customerId);

        await this.customersService.validateOwnership(customerId, userId, true);

        const { page, size, sortBy, sortDirection, status, productId } = query;

        const allowedSortFields = ['id', 'createdAt', 'notifiedAt', 'status'];

        if (!allowedSortFields.includes(sortBy)) {
            throw new BadRequestException('Campo de ordenamiento inválido.');
        }

        const qb = this.dataSource.manager
            .createQueryBuilder(StockNotificationEntity, 'notification')
            .innerJoinAndSelect('notification.product', 'product')
            .leftJoinAndSelect('notification.productVariant', 'variant')
            .where('notification.customerId = :customerId', { customerId });

        if (status !== undefined) {
            qb.andWhere('notification.status = :status', { status });
        }

        if (productId !== undefined) {
            qb.andWhere('notification.productId = :productId', { productId });
        }

        qb.orderBy(`notification.${sortBy}`, sortDirection);

        if (sortBy !== 'id') {
            qb.addOrderBy('notification.id', 'ASC');
        }

        const [notifications, totalElements] = await qb
            .skip(page * size)
            .take(size)
            .getManyAndCount();

        return {
            content: notifications.map(notification =>
                this.toResponse(notification, notification.product, notification.productVariant)),
            page,
            size,
            totalElements,
            totalPages: Math.ceil(totalElements / size),
            sortBy,
            sortDirection,
        };
    }

    async cancel(customerId: number, notificationId: number, userId: number): Promise<void> {

        this.validateId(customerId);
        this.validateId(notificationId);

        await this.customersService.validateOwnership(customerId, userId, true);

        await this.dataSource.transaction(async manager => {

            const notification = await manager.findOne(StockNotificationEntity, {
                where: { id: notificationId, customerId },
                lock: { mode: 'pessimistic_write' },
            });

            if (!notification) {
                throw new NotFoundException('Solicitud de notificación no encontrada.');
            }

            if (notification.status !== StockNotificationStatus.PENDING) {
                throw new ConflictException('Solo se pueden cancelar solicitudes pendientes.');
            }

            notification.status = StockNotificationStatus.CANCELLED;
            notification.cancelledAt = new Date();

            await manager.save(StockNotificationEntity, notification);
        });
    }

    private async findPublishedProduct(productId: number, manager: EntityManager): Promise<ProductEntity> {

        const product = await manager.findOne(ProductEntity, {
            where: { id: productId },
            lock: { mode: 'pessimistic_write' },
        });

        if (!product ||
            product.deletedAt !== null ||
            product.publicationStatus !== ProductPublicationStatus.PUBLISHED) {
            throw new NotFoundException('Producto publicado no encontrado.');
        }

        const publicProduct = await manager.findOne(ProductEntity, {
            where: { id: productId },
            relations: { producer: { user: true } },
        });

        if (!publicProduct?.producer?.user?.isActive ||
            publicProduct.producer.user.role !== UserRole.PRODUCER) {
            throw new NotFoundException('Producto publicado no encontrado.');
        }

        return publicProduct;
    }

    private validateId(id: number): void {

        if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
            throw new BadRequestException('El identificador debe ser un número entero positivo válido.');
        }
    }

    private toResponse(notification: StockNotificationEntity, product: ProductEntity, variant: ProductVariantEntity | null): StockNotificationResponseDto {

        return {
            id: notification.id,
            customerId: notification.customerId,
            productId: notification.productId,
            productName: product.name ?? '',
            variantId: notification.productVariantId,
            size: variant?.size ?? null,
            color: variant?.color ?? null,
            status: notification.status,
            createdAt: notification.createdAt,
            notifiedAt: notification.notifiedAt,
            cancelledAt: notification.cancelledAt,
        };
    }
}
