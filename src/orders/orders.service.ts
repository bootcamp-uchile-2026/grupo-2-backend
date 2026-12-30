import { AdminOrderQueryDto } from '../dto/admin-order-query.dto';
import { AdminOrderPageDto } from '../dto/admin-order-page.dto';
import { imageUrl } from '../common/utils/image-url';
import { toPage } from '../common/utils/to-page';
import { StockNotificationDeliveryService } from '../stock-notifications/stock-notification-delivery.service';
import { OrderStatusHistoryEntity } from '../models/order-status-history.entity';
import { ProductVariantEntity } from '../models/product-variant.entity';
import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { DataSource, EntityManager, In, SelectQueryBuilder } from 'typeorm';
import { CustomersService } from '../customers/customers.service';
import { ProductsService } from '../products/products.service';
import { ProductVariantsService } from '../products/product-variants.service';
import { CartsService } from '../carts/carts.service';
import { CartEntity } from '../models/cart.entity';
import { CartItemEntity } from '../models/cart-item.entity';
import { AddressEntity } from '../models/address.entity';
import { ProductEntity, ProductPublicationStatus, CompleteProduct, isCompleteProduct } from '../models/product.entity';
import { ProductImageEntity } from '../models/product-image.entity';
import { UserEntity, UserRole } from '../models/user.entity';
import { CheckoutPreviewDto } from '../dto/checkout-preview.dto';
import { CheckoutPreviewResponseDto } from '../dto/checkout-preview-response.dto';
import { CheckoutItemResponseDto } from '../dto/checkout-item-response.dto';
import { CartNotFoundError } from '../common/errors/cart-not-found.error';
import { AddressNotFoundError } from '../common/errors/address-not-found.error';
import { EmptyCartError } from '../common/errors/empty-cart.error';
import { InsufficientStockError } from '../common/errors/insufficient-stock.error';
import { InsufficientGreenPointsError } from '../common/errors/insufficient-green-points.error';
import { CreateOrderDto } from '../dto/create-order.dto';
import { OrderResponseDto } from '../dto/order-response.dto';
import { AdminOrderResponseDto } from '../dto/admin-order-response.dto';
import { CustomerEntity } from '../models/customer.entity';
import { CustomerNotFoundError } from '../common/errors/customer-not-found.error';
import { CheckoutTotalChangedError } from '../common/errors/checkout-total-changed.error';
import { OrderEntity, OrderStatus, PaymentStatus, DeliveryMethod } from '../models/order.entity';
import { OrderItemEntity } from '../models/order-item.entity';
import { GreenPointMovementEntity, GreenPointMovementType } from '../models/green-point-movement.entity';
import { OrderMapper } from './order.mapper';
import { OrderQueryDto } from '../dto/order-query.dto';
import { OrderNotFoundError } from '../common/errors/order-not-found.error';
import { ProducersService } from '../producers/producers.service';
import { ProducerOrderDetailDto } from '../dto/producer-order-detail.dto';
import { InvalidOrderStatusError } from '../common/errors/invalid-order-status.error';
import { UpdateOrderStatusDto } from '../dto/update-order-status.dto';
import { StatisticsQueryDto } from '../dto/statistics-query.dto';
import { OrderStatisticsDto } from '../dto/order-statistics.dto';


@Injectable()
export class OrdersService {

    private readonly shippingCost = 2990;
    private readonly maxRedemptionPercentage = 20;

    constructor(
        private readonly stockNotificationDeliveryService: StockNotificationDeliveryService,
        private readonly customersService: CustomersService,
        private readonly productsService: ProductsService,
        private readonly productVariantsService: ProductVariantsService,
        private readonly cartsService: CartsService,
        private readonly dataSource: DataSource,
        private readonly producersService: ProducersService,) { }

    private async buildAdminResponse(order: OrderEntity, orderItems: OrderItemEntity[], manager: EntityManager = this.dataSource.manager): Promise<AdminOrderResponseDto> {

        const customer = await manager.findOne(CustomerEntity, {
            where: { id: order.customerId },
            relations: { user: true },
        });

        if (!customer) {
            throw new CustomerNotFoundError();
        }

        const history = await manager.find(OrderStatusHistoryEntity, {
            where: { orderId: order.id },
            relations: { changedByUser: true },
            order: { id: 'ASC' },
        });

        return {
            ...OrderMapper.toResponseDto(order, orderItems, history),
            customerName: [customer.user.firstName, customer.user.lastName].filter(Boolean).join(' '),
            statusHistory: history.map(entry => ({
                previousStatus: entry.previousStatus,
                status: entry.newStatus,
                createdAt: entry.createdAt,
                changedByUserId: entry.changedByUserId,
                changedByName: [entry.changedByUser.firstName, entry.changedByUser.lastName].filter(Boolean).join(' '),
            })),
        };
    }

    private async findStatusHistory(orderId: number, manager: EntityManager = this.dataSource.manager): Promise<OrderStatusHistoryEntity[]> {

        return manager.find(OrderStatusHistoryEntity, {
            where: { orderId },
            order: { id: 'ASC' },
        });
    }

    private async registerStatusHistory(order: OrderEntity, previousStatus: OrderStatus | null, userId: number, manager: EntityManager): Promise<void> {

        await manager.save(OrderStatusHistoryEntity, {
            orderId: order.id,
            previousStatus,
            newStatus: order.status,
            changedByUserId: userId,
            createdAt: order.updatedAt,
        });
    }

    private async lockCustomer(customerId: number, manager: EntityManager): Promise<void> {

        const customer = await manager.findOne(CustomerEntity, {
            where: {
                id: customerId,
            },
            lock: {
                mode: 'pessimistic_write',
            },
        });

        if (!customer) {
            throw new CustomerNotFoundError();
        }
    }

    private async lockProducts(productIds: number[], manager: EntityManager): Promise<void> {

        const sortedProductIds = [...new Set(productIds)]
            .sort((a, b) => a - b);

        for (const productId of sortedProductIds) {

            const product = await manager.findOne(ProductEntity, {
                where: {
                    id: productId,
                },
                lock: {
                    mode: 'pessimistic_write',
                },
            });

            if (!product) {
                throw new ConflictException(
                    'Uno de los productos ya no está disponible.',
                );
            }
        }
    }

    private async lockProducerUsers(items: CartItemEntity[], manager: EntityManager): Promise<void> {
        const userIds = [...new Set(items.map(item => item.product.producer.userId))]
            .sort((a, b) => a - b);

        for (const userId of userIds) {
            const user = await manager.findOne(UserEntity, {
                where: { id: userId, role: UserRole.PRODUCER, isActive: true },
                lock: { mode: 'pessimistic_write' },
            });

            if (!user) {
                throw new ConflictException('Uno de los productores ya no está disponible.');
            }
        }
    }

    async preview(customerId: number, dto: CheckoutPreviewDto, userId: number): Promise<CheckoutPreviewResponseDto> {
        const manager = this.dataSource.manager;

        await this.customersService.validateOwnership(customerId, userId, true, manager);

        const address = await this.findShippingAddress(customerId, dto.addressId, manager);

        const cart = await this.findCart(customerId, manager);

        const items = await this.findCartItems(cart.id, manager);

        return this.calculateCheckout(
            customerId,
            address.id,
            items,
            dto.greenPointsToRedeem ?? 0,
            manager,
            dto.deliveryMethod ?? DeliveryMethod.HOME_DELIVERY,
        );
    }

    async confirm(customerId: number, dto: CreateOrderDto, userId: number): Promise<OrderResponseDto> {

        return this.dataSource.transaction(async manager => {

            await this.customersService.validateOwnership(customerId, userId, true, manager);

            await this.lockCustomer(customerId, manager);

            await this.customersService.validateOwnership(customerId, userId, true, manager);

            const cart = await this.cartsService.findCartForUpdate(customerId, manager);

            const address = await this.findShippingAddress(customerId, dto.addressId, manager);

            const cartItems = await this.findCartItems(cart.id, manager);

            await this.lockProducts(
                cartItems.map(item => item.productId),
                manager,
            );
            await this.lockProducerUsers(cartItems, manager);

            const updatedCartItems = await this.findCartItems(cart.id, manager);

            const checkout = await this.calculateCheckout(customerId, address.id, updatedCartItems, dto.greenPointsToRedeem ?? 0, manager, dto.deliveryMethod ?? DeliveryMethod.HOME_DELIVERY);

            if (checkout.total !== dto.expectedTotal) {
                throw new CheckoutTotalChangedError();
            }

            const now = new Date();

            const customer = await manager.findOne(CustomerEntity, {
                where: { id: customerId },
                relations: { user: true },
            });

            if (!customer) {
                throw new CustomerNotFoundError();
            }

            const order = await manager.save(OrderEntity, {
                customerId,
                addressId: address.id,
                status: OrderStatus.CONFIRMED,
                paymentMethod: dto.paymentMethod,
                deliveryMethod: checkout.deliveryMethod,
                paymentStatus: PaymentStatus.PAID,
                shippingCost: checkout.shippingCost,
                shippingRecipientName: address.recipientName,
                customerEmail: customer.user.email,
                shippingRecipientPhone: address.recipientPhone,
                shippingStreet: address.street,
                shippingStreetNumber: address.streetNumber,
                shippingApartment: address.apartment,
                shippingCommune: address.commune,
                shippingRegion: address.region,
                shippingReference: address.reference,
                createdAt: now,
                updatedAt: now,
                confirmedAt: now,
                shippedAt: null,
                deliveredAt: null,
                cancelledAt: null,
            });

            await this.registerStatusHistory(order, null, userId, manager);

            const orderItems: OrderItemEntity[] = [];

            for (const item of checkout.items) {

                const cartItem = updatedCartItems.find(
                    cartItem => cartItem.id === item.itemId,
                );

                if (!cartItem) {
                    throw new ConflictException('El carrito fue modificado durante la compra.');
                }

                const product = cartItem.product;
                const variant = cartItem.productVariant;

                this.validateProductAvailability(product, variant, item.quantity);

                const details =
                    await this.productsService.findSpecializedDetails(
                        product,
                        manager,
                    );

                const orderItem = await manager.save(OrderItemEntity, {
                    orderId: order.id,
                    productId: product.id,
                    productVariantId: variant.id,
                    productName: product.name,
                    productDescription: product.description,
                    primaryImageFileId: item.primaryImageFileId,
                    productCategoryName: product.category?.name ?? null,
                    productDetails: details ?? null,
                    productSize: variant.size,
                    productColor: variant.color,
                    productMaterial:
                        typeof details?.material === 'string'
                            ? details.material
                            : null,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    originalUnitPrice: item.originalUnitPrice,
                    unitCo2Avoided: product.co2Avoided,
                    unitGreenPoints: item.unitGreenPoints,
                    greenPointDiscount: item.greenPointDiscount,
                });

                orderItems.push(orderItem);

                await manager.update(
                    ProductVariantEntity,
                    variant.id,
                    {
                        stock: variant.stock - item.quantity,
                        updatedAt: now,
                    },
                );

                await manager.update(ProductEntity, product.id, {
                    updatedAt: now,
                });
            }

            if (checkout.greenPointsRedeemed > 0) {

                await manager.save(GreenPointMovementEntity, {
                    customerId,
                    type: GreenPointMovementType.REDEMPTION,
                    points: -checkout.greenPointsRedeemed,
                    orderId: order.id,
                    returnId: null,
                    reviewId: null,
                    description: 'Canje de puntos verdes en compra',
                    createdAt: now,
                });
            }

            await manager.delete(CartItemEntity, {
                cartId: cart.id,
            });

            await manager.update(CartEntity, cart.id, {
                updatedAt: now,
            });
            const history = await this.findStatusHistory(order.id, manager);

            return OrderMapper.toResponseDto(order, orderItems, history);
        });
    }

    async findOrdersByCustomer(customerId: number, query: OrderQueryDto, userId: number) {

        await this.customersService.validateOwnership(customerId, userId, true);

        const queryBuilder = this.dataSource.manager
            .createQueryBuilder(OrderEntity, 'order')
            .where('order.customerId = :customerId', {
                customerId,
            });

        return this.paginateOrders(queryBuilder, query);
    }

    async findOrderByCustomer(customerId: number, orderId: number, userId: number): Promise<OrderResponseDto> {
        await this.customersService.validateOwnership(customerId, userId, true);


        const order = await this.dataSource.manager.findOne(
            OrderEntity,
            {
                where: {
                    id: orderId,
                    customerId,
                },
            },
        );

        if (!order) {
            throw new OrderNotFoundError();
        }

        const orderItems = await this.findItemsByOrders([
            order.id,
        ]);

        const history = await this.findStatusHistory(order.id);

        return OrderMapper.toResponseDto(order, orderItems, history);
    }

    async findAllOrders(query: AdminOrderQueryDto): Promise<AdminOrderPageDto> {

        const { search, startDate, endDate } = query;

        if (startDate && endDate && startDate > endDate) {
            throw new BadRequestException('La fecha inicial no puede ser posterior a la fecha final.');
        }

        const queryBuilder = this.dataSource.manager
            .createQueryBuilder(OrderEntity, 'order')
            .innerJoin('customers', 'customer', 'customer.id = order.customerId')
            .innerJoin('users', 'customerUser', 'customerUser.id = customer.user_id');

        if (search?.trim()) {
            queryBuilder.andWhere(`(
                ('BO-' || LPAD("order".id::text, GREATEST(6, LENGTH("order".id::text)), '0')) ILIKE :search
                OR CONCAT_WS(' ', "customerUser".first_name, "customerUser".last_name) ILIKE :search
                OR EXISTS (
                    SELECT 1
                    FROM order_items oi
                    JOIN products p ON p.id = oi.product_id
                    JOIN producers pr ON pr.id = p.producer_id
                    WHERE oi.order_id = "order".id
                    AND pr.business_name ILIKE :search
                )
            )`, { search: `%${search.trim().replace(/^#/, '')}%` });
        }

        if (startDate) {
            queryBuilder.andWhere(
                `order.createdAt >= (CAST(:startDate AS date)::timestamp AT TIME ZONE 'America/Santiago')`,
                { startDate },
            );
        }

        if (endDate) {
            queryBuilder.andWhere(
                `order.createdAt < ((CAST(:endDate AS date) + 1)::timestamp AT TIME ZONE 'America/Santiago')`,
                { endDate },
            );
        }

        const result = await this.paginateOrders(queryBuilder, query);

        if (result.content.length === 0) {
            return { ...result, content: [] };
        }

        const orderIds = result.content.map(order => order.id);
        const customerIds = [...new Set(result.content.map(order => order.customerId))];

        const customers = await this.dataSource.manager.find(CustomerEntity, {
            where: { id: In(customerIds) },
            relations: { user: true },
        });

        const producers = await this.dataSource.manager
            .createQueryBuilder(OrderItemEntity, 'item')
            .innerJoin(ProductEntity, 'product', 'product.id = item.productId')
            .innerJoin('producers', 'producer', 'producer.id = product.producerId')
            .select('item.orderId', 'orderId')
            .addSelect('producer.id', 'id')
            .addSelect('producer.business_name', 'businessName')
            .where('item.orderId IN (:...orderIds)', { orderIds })
            .distinct(true)
            .orderBy('producer.id', 'ASC')
            .getRawMany<{ orderId: number; id: number; businessName: string }>();

        const customerMap = new Map(customers.map(customer => [
            customer.id,
            [customer.user.firstName, customer.user.lastName].filter(Boolean).join(' '),
        ]));

        const content = result.content.map(order => ({
            ...order,
            customerName: customerMap.get(order.customerId) ?? '',
            producers: producers
                .filter(producer => Number(producer.orderId) === order.id)
                .map(producer => ({
                    id: Number(producer.id),
                    businessName: producer.businessName,
                })),
        }));

        return { ...result, content };
    }

    async findOrderByAdmin(orderId: number): Promise<AdminOrderResponseDto> {


        const order = await this.dataSource.manager.findOne(
            OrderEntity,
            {
                where: {
                    id: orderId,
                },
            },
        );

        if (!order) {
            throw new OrderNotFoundError();
        }

        const orderItems = await this.findItemsByOrders([
            order.id,
        ]);

        return this.buildAdminResponse(order, orderItems);
    }
    async findOrdersByProducer(producerId: number, query: OrderQueryDto, userId: number) {
        await this.producersService.validateOwnership(producerId, userId);

        const { page, size, sortBy, sortDirection, status } = query;


        const queryBuilder = this.dataSource.manager
            .createQueryBuilder(OrderEntity, 'order')
            .innerJoin(
                OrderItemEntity,
                'item',
                'item.orderId = order.id',
            )
            .innerJoin(
                ProductEntity,
                'product',
                'product.id = item.productId',
            )
            .where('product.producerId = :producerId', {
                producerId,
            })
            .distinct(true);

        if (status !== undefined) {
            queryBuilder.andWhere('order.status = :status', {
                status,
            });
        }

        const totalElements = await queryBuilder.getCount();

        queryBuilder.orderBy(`order.${sortBy}`, sortDirection);

        if (sortBy !== 'id') {
            queryBuilder.addOrderBy('order.id', 'ASC');
        }

        const orders = await queryBuilder
            .offset(page * size)
            .limit(size)
            .getMany();

        const orderItems = await this.findItemsByProducer(
            producerId,
            orders.map(order => order.id),
        );

        const content = orders.map(order =>
            OrderMapper.toProducerSummaryDto(
                order,
                orderItems.filter(item => item.orderId === order.id),
            ),
        );

        return toPage(content, totalElements, { page, size, sortBy, sortDirection });
    }

    async cancelOrderByCustomer(customerId: number, orderId: number, userId: number): Promise<OrderResponseDto> {


        const result = await this.dataSource.transaction(async manager => {

            await this.customersService.validateOwnership(
                customerId,
                userId,
                true,
                manager,
            );

            await this.lockCustomer(
                customerId,
                manager,
            );

            const order = await manager.findOne(OrderEntity, {
                where: {
                    id: orderId,
                    customerId,
                },
                lock: {
                    mode: 'pessimistic_write',
                },
            });

            if (!order) {
                throw new OrderNotFoundError();
            }

            if (order.status !== OrderStatus.CONFIRMED) {
                throw new InvalidOrderStatusError(
                    'El cliente solo puede cancelar pedidos confirmados.',
                );
            }

            const orderItems = await this.findItemsByOrders(
                [order.id],
                manager,
            );

            const previousStatus = order.status;

            const response = await this.cancelOrder(order, orderItems, manager);

            await this.registerStatusHistory(order, previousStatus, userId, manager);

            const history = await this.findStatusHistory(order.id, manager);

            response.statusHistory = history.map(entry => ({
                previousStatus: entry.previousStatus,
                status: entry.newStatus,
                createdAt: entry.createdAt,
            }));

            return response;
        });

        void this.stockNotificationDeliveryService.processPending(
            [...new Set(result.items.map(item => item.productId))]
        );

        return result;
    }

    async updateOrderStatus(orderId: number, dto: UpdateOrderStatusDto, userId: number): Promise<AdminOrderResponseDto> {


        const result = await this.dataSource.transaction(async manager => {

            const existingOrder = await manager.findOne(OrderEntity, {
                where: {
                    id: orderId,
                },
            });

            if (!existingOrder) {
                throw new OrderNotFoundError();
            }

            await this.lockCustomer(
                existingOrder.customerId,
                manager,
            );

            const order = await manager.findOne(OrderEntity, {
                where: {
                    id: orderId,
                },
                lock: {
                    mode: 'pessimistic_write',
                },
            });

            if (!order) {
                throw new OrderNotFoundError();
            }

            const orderItems = await this.findItemsByOrders(
                [order.id],
                manager,
            );

            const previousStatus = order.status;

            if (dto.status !== OrderStatus.SHIPPED &&
                (dto.shippingCarrier !== undefined || dto.trackingNumber !== undefined)) {
                throw new BadRequestException('Los datos de despacho solo pueden registrarse al despachar el pedido.');
            }

            switch (dto.status) {

                case OrderStatus.PREPARING:
                case OrderStatus.READY_TO_SHIP:
                    await this.prepareOrder(order, orderItems, dto.status, manager);
                    break;

                case OrderStatus.SHIPPED:
                    await this.shipOrder(order, orderItems, dto, manager);
                    break;

                case OrderStatus.DELIVERED:
                    await this.deliverOrder(order, orderItems, manager);
                    break;

                case OrderStatus.CANCELLED:
                    await this.cancelOrder(order, orderItems, manager);
                    break;

                default:
                    throw new InvalidOrderStatusError('La transición solicitada no está permitida.');
            }

            await this.registerStatusHistory(order, previousStatus, userId, manager);

            return this.buildAdminResponse(order, orderItems, manager);
        });

        if (dto.status === OrderStatus.CANCELLED) {
            void this.stockNotificationDeliveryService.processPending(
                [...new Set(result.items.map(item => item.productId))]
            );
        }

        return result;
    }

    async getStatistics(query: StatisticsQueryDto): Promise<OrderStatisticsDto> {

        const orders = await this.dataSource.query(
            `
        SELECT
            COUNT(*) AS "totalOrders",

            COUNT(*) FILTER (
                WHERE status = 'CONFIRMED'
            ) AS "confirmedOrders",

            COUNT(*) FILTER (
                WHERE status = 'PREPARING'
            ) AS "preparingOrders",

            COUNT(*) FILTER (
                WHERE status = 'READY_TO_SHIP'
            ) AS "readyToShipOrders",

            COUNT(*) FILTER (
                WHERE status = 'SHIPPED'
            ) AS "shippedOrders",

            COUNT(*) FILTER (
                WHERE status = 'DELIVERED'
            ) AS "deliveredOrders",

            COUNT(*) FILTER (
                WHERE status = 'CANCELLED'
            ) AS "cancelledOrders"

        FROM orders
        `,
        );

        const sales = await this.dataSource.query(
            `
        SELECT
            COALESCE(
                SUM(
                    oi.quantity - COALESCE(returned.quantity, 0)
                ),
                0
            ) AS "netUnitsSold",

            COALESCE(
                SUM(
                    (oi.quantity - COALESCE(returned.quantity, 0))
                    * oi.unit_price
                ),
                0
            ) AS "netSales",

            COALESCE(
                SUM(
                    (oi.quantity - COALESCE(returned.quantity, 0))
                    * oi.unit_co2_avoided
                ),
                0
            ) AS "co2Avoided"

        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id

        LEFT JOIN (
            SELECT
                ri.order_item_id,
                SUM(ri.quantity) AS quantity
            FROM return_items ri
            JOIN returns r ON r.id = ri.return_id
            WHERE r.status = 'COMPLETED'
            GROUP BY ri.order_item_id
        ) returned ON returned.order_item_id = oi.id

        WHERE o.status = 'DELIVERED'
          AND (
              $1::text IS NULL
              OR o.delivered_at >= (
                  DATE_TRUNC(
                      $1::text,
                      NOW() AT TIME ZONE 'America/Santiago'
                  ) AT TIME ZONE 'America/Santiago'
              )
          )
        `,
            [query.period ?? null],
        );

        return {
            totalOrders:
                Number(orders[0].totalOrders),

            confirmedOrders:
                Number(orders[0].confirmedOrders),

            preparingOrders:
                Number(orders[0].preparingOrders),

            readyToShipOrders:
                Number(orders[0].readyToShipOrders),

            shippedOrders:
                Number(orders[0].shippedOrders),

            deliveredOrders:
                Number(orders[0].deliveredOrders),

            cancelledOrders:
                Number(orders[0].cancelledOrders),

            netUnitsSold:
                Number(sales[0].netUnitsSold),

            netSales:
                Number(sales[0].netSales),

            co2Avoided:
                Number(sales[0].co2Avoided),
        };
    }

    private async prepareOrder(order: OrderEntity, orderItems: OrderItemEntity[], targetStatus: OrderStatus, manager: EntityManager): Promise<OrderResponseDto> {

        const requiredStatus = targetStatus === OrderStatus.PREPARING
            ? OrderStatus.CONFIRMED
            : OrderStatus.PREPARING;

        if (order.status !== requiredStatus) {
            throw new InvalidOrderStatusError('La transicion de preparacion solicitada no esta permitida.');
        }

        if (order.paymentStatus !== PaymentStatus.PAID) {
            throw new InvalidOrderStatusError('El pedido debe estar pagado.');
        }

        if (orderItems.length === 0) {
            throw new InvalidOrderStatusError('El pedido no contiene productos.');
        }

        order.status = targetStatus;
        order.updatedAt = new Date();

        await manager.save(OrderEntity, order);

        return OrderMapper.toResponseDto(order, orderItems);
    }

    private async shipOrder(order: OrderEntity, orderItems: OrderItemEntity[], dto: UpdateOrderStatusDto, manager: EntityManager): Promise<OrderResponseDto> {

        if (order.status !== OrderStatus.READY_TO_SHIP) {
            throw new InvalidOrderStatusError('Solo se pueden despachar pedidos listos para despacho.');
        }

        if (order.paymentStatus !== PaymentStatus.PAID) {
            throw new InvalidOrderStatusError('El pedido debe estar pagado para ser despachado.');
        }

        if (orderItems.length === 0) {
            throw new InvalidOrderStatusError('El pedido no contiene productos.');
        }

        if (!dto.shippingCarrier?.trim() || !dto.trackingNumber?.trim()) {
            throw new BadRequestException('El transportista y el numero de seguimiento son obligatorios.');
        }

        const now = new Date();

        order.status = OrderStatus.SHIPPED;
        order.shippingCarrier = dto.shippingCarrier.trim();
        order.trackingNumber = dto.trackingNumber.trim();
        order.shippedAt = now;
        order.updatedAt = now;

        await manager.save(OrderEntity, order);

        return OrderMapper.toResponseDto(order, orderItems);
    }

    private async deliverOrder(order: OrderEntity, orderItems: OrderItemEntity[], manager: EntityManager): Promise<OrderResponseDto> {
        if (order.status !== OrderStatus.SHIPPED) {
            throw new InvalidOrderStatusError(
                'Solo se pueden entregar pedidos despachados.',
            );
        }

        if (order.paymentStatus !== PaymentStatus.PAID) {
            throw new InvalidOrderStatusError(
                'El pedido debe estar pagado para ser entregado.',
            );
        }

        if (orderItems.length === 0) {
            throw new InvalidOrderStatusError(
                'El pedido no contiene productos.',
            );
        }

        const now = new Date();

        order.status = OrderStatus.DELIVERED;
        order.deliveredAt = now;
        order.updatedAt = now;

        const response = OrderMapper.toResponseDto(order, orderItems);

        await manager.save(OrderEntity, order);

        if (response.estimatedGreenPoints > 0) {

            await manager.save(GreenPointMovementEntity, {
                customerId: order.customerId,
                type: GreenPointMovementType.PURCHASE,
                points: response.estimatedGreenPoints,
                orderId: order.id,
                returnId: null,
                reviewId: null,
                description: 'Puntos verdes por compra entregada',
                createdAt: now,
            });
        }
        return response;
    }
    async findOrderByProducer(producerId: number, orderId: number, userId: number): Promise<ProducerOrderDetailDto> {

        await this.producersService.validateOwnership(producerId, userId);


        const order = await this.dataSource.manager.findOne(
            OrderEntity,
            {
                where: {
                    id: orderId,
                },
            },
        );

        if (!order) {
            throw new OrderNotFoundError();
        }

        const orderItems = await this.findItemsByProducer(
            producerId,
            [order.id],
        );

        if (orderItems.length === 0) {
            throw new OrderNotFoundError();
        }

        return OrderMapper.toProducerDetailDto(
            order,
            orderItems,
        );
    }

    private async findItemsByProducer(producerId: number, orderIds: number[], manager: EntityManager = this.dataSource.manager): Promise<OrderItemEntity[]> {

        if (orderIds.length === 0) {
            return [];
        }

        return manager
            .createQueryBuilder(OrderItemEntity, 'item')
            .innerJoin(
                ProductEntity,
                'product',
                'product.id = item.productId',
            )
            .where('product.producerId = :producerId', {
                producerId,
            })
            .andWhere('item.orderId IN (:...orderIds)', {
                orderIds,
            })
            .orderBy('item.id', 'ASC')
            .getMany();
    }

    private async findShippingAddress(customerId: number, addressId: number, manager: EntityManager): Promise<AddressEntity> {
        const address = await manager.findOne(AddressEntity, {
            where: {
                id: addressId,
                customerId,
                isActive: true,
            },
        });

        if (!address) {
            throw new AddressNotFoundError();
        }

        return address;
    }

    private async findItemsByOrders(orderIds: number[], manager: EntityManager = this.dataSource.manager): Promise<OrderItemEntity[]> {

        if (orderIds.length === 0) {
            return [];
        }

        return manager.find(OrderItemEntity, {
            where: {
                orderId: In(orderIds),
            },
            order: {
                id: 'ASC',
            },
        });
    }

    private async findCart(customerId: number, manager: EntityManager): Promise<CartEntity> {

        const cart = await manager.findOne(CartEntity, {
            where: { customerId },
        });

        if (!cart) {
            throw new CartNotFoundError();
        }

        return cart;
    }

    private async findCartItems(cartId: number, manager: EntityManager): Promise<CartItemEntity[]> {

        const items = await manager.find(CartItemEntity, {
            where: {
                cartId,
            },
            relations: {
                productVariant: true,
                product: {
                    producer: {
                        user: true,
                    },
                    category: true,
                },
            },
            order: {
                productId: 'ASC',
                productVariantId: 'ASC',
            },
        });

        if (items.length === 0) {
            throw new EmptyCartError();
        }

        return items;
    }

    private async calculateCheckout(customerId: number, addressId: number, items: CartItemEntity[], greenPointsToRedeem: number, manager: EntityManager, deliveryMethod: DeliveryMethod): Promise<CheckoutPreviewResponseDto> {

        const now = new Date();

        const productIds = items.map(item => item.productId);

        const images = await manager.find(ProductImageEntity, {
            where: {
                productId: In(productIds),
                isPrimary: true,
            },
        });

        const imageMap = new Map(images.map(image => [
            image.productId,
            image.fileId,
        ]),
        );

        const responseItems: CheckoutItemResponseDto[] =
            items.map(item => {

                const product = item.product;

                const variant = item.productVariant;

                this.validateProductAvailability(product, variant, item.quantity);

                const unitPrice = this.productsService.getActiveOfferPrice(product, now) ?? product.price;

                const unitGreenPoints = this.productsService.calculateGreenPoints(product.co2Avoided);

                const unitCo2Avoided = Number(product.co2Avoided);

                const subtotal = unitPrice * item.quantity;

                return {
                    itemId: item.id,
                    variantId: variant.id,
                    size: variant.size,
                    color: variant.color,
                    productId: product.id,
                    productName: product.name,
                    producerId: product.producerId,
                    producerName: product.producer.businessName,
                    primaryImageFileId:
                        imageMap.get(product.id) ?? null,
                    primaryImageUrl: imageUrl(imageMap.get(product.id) ?? null),
                    quantity: item.quantity,
                    unitPrice,
                    originalUnitPrice: product.price,
                    subtotal,
                    greenPointDiscount: 0,
                    total: subtotal,
                    unitCo2Avoided,
                    unitGreenPoints,
                    co2Avoided: Number(
                        (unitCo2Avoided * item.quantity).toFixed(4),
                    ),
                    greenPoints:
                        unitGreenPoints * item.quantity,
                };
            });

        const subtotal = responseItems.reduce((total, item) => total + item.subtotal, 0);

        const originalSubtotal = responseItems.reduce((total, item) => total + item.originalUnitPrice * item.quantity, 0);

        const productDiscount = originalSubtotal - subtotal;

        const availableGreenPoints = await this.customersService.getGreenPointsBalance(customerId, manager);

        const maxDiscount = Math.floor(subtotal * this.maxRedemptionPercentage / 100);

        const maxGreenPointsToRedeem = Math.max(0, Math.min(availableGreenPoints, maxDiscount));

        this.validateRedemption(
            greenPointsToRedeem,
            availableGreenPoints,
            maxDiscount,
        );

        this.distributeDiscount(
            responseItems,
            subtotal,
            greenPointsToRedeem,
        );

        const totalItems = responseItems.reduce(
            (total, item) => total + item.quantity,
            0,
        );

        const estimatedGreenPoints = responseItems.reduce(
            (total, item) => total + item.greenPoints,
            0,
        );

        const estimatedCo2Avoided = Number(
            responseItems.reduce(
                (total, item) => total + item.co2Avoided,
                0,
            ).toFixed(4),
        );

        return {
            customerId,
            addressId,
            deliveryMethod,
            items: responseItems,
            totalProducts: new Set(responseItems.map(item => item.productId)).size,
            totalItems,
            subtotal,
            originalSubtotal,
            productDiscount,
            shippingCost: this.shippingCost,
            availableGreenPoints,
            maxGreenPointsToRedeem,
            greenPointsRedeemed: greenPointsToRedeem,
            remainingGreenPoints:
                availableGreenPoints - greenPointsToRedeem,
            estimatedGreenPoints,
            estimatedCo2Avoided,
            total:
                subtotal +
                this.shippingCost -
                greenPointsToRedeem,
        };
    }

    private validateProductAvailability(product: ProductEntity, variant: ProductVariantEntity, quantity: number): asserts product is CompleteProduct {

        if (!Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 3
        ) {
            throw new BadRequestException(
                'La cantidad debe ser un número entero entre 1 y 3.',
            );
        }

        const producerUser = product.producer.user;

        if (
            !isCompleteProduct(product) ||
            product.publicationStatus !== ProductPublicationStatus.PUBLISHED ||
            product.deletedAt !== null ||
            product.producer.deletedAt !== null ||
            !producerUser.isActive ||
            producerUser.role !== UserRole.PRODUCER
        ) {
            throw new ConflictException(
                `El producto ${product.name} no está disponible.`,
            );
        }

        if (!variant || !variant.isActive || variant.productId !== product.id) {
            throw new ConflictException('La variante seleccionada ya no está disponible.');
        }

        if (quantity > variant.stock) {
            throw new InsufficientStockError(product.name);
        }
    }

    private validateRedemption(greenPointsToRedeem: number, availableGreenPoints: number, maxDiscount: number): void {

        if (!Number.isInteger(greenPointsToRedeem) ||
            greenPointsToRedeem < 0
        ) {
            throw new BadRequestException(
                'La cantidad de puntos verdes debe ser un número entero mayor o igual a cero.',
            );
        }

        if (greenPointsToRedeem === 0) {
            return;
        }

        if (greenPointsToRedeem > maxDiscount) {
            throw new BadRequestException(
                'El canje de puntos verdes no puede superar el 20% del subtotal.',
            );
        }

        if (greenPointsToRedeem > availableGreenPoints) {
            throw new InsufficientGreenPointsError();
        }
    }

    private async paginateOrders(queryBuilder: SelectQueryBuilder<OrderEntity>, query: OrderQueryDto) {

        const { page, size, sortBy, sortDirection, status } = query;


        if (status !== undefined) {
            queryBuilder.andWhere('order.status = :status', {
                status,
            });
        }

        const totalElements = await queryBuilder.getCount();

        queryBuilder.orderBy(`order.${sortBy}`, sortDirection);

        if (sortBy !== 'id') {
            queryBuilder.addOrderBy('order.id', 'ASC');
        }

        const orders = await queryBuilder
            .offset(page * size)
            .limit(size)
            .getMany();

        const orderItems = await this.findItemsByOrders(
            orders.map(order => order.id),
        );

        const content = orders.map(order =>
            OrderMapper.toSummaryDto(
                order,
                orderItems.filter(item => item.orderId === order.id),
            ),
        );

        return toPage(content, totalElements, { page, size, sortBy, sortDirection });
    }

    private async cancelOrder(order: OrderEntity, orderItems: OrderItemEntity[], manager: EntityManager): Promise<OrderResponseDto> {

        const allowedStatuses = [
            OrderStatus.CONFIRMED,
            OrderStatus.PREPARING,
            OrderStatus.READY_TO_SHIP,
        ];

        if (!allowedStatuses.includes(order.status)) {
            throw new InvalidOrderStatusError(
                'El estado actual del pedido no permite su cancelación.',
            );
        }

        const now = new Date();

        if (order.status === OrderStatus.CONFIRMED ||
            order.status === OrderStatus.PREPARING ||
            order.status === OrderStatus.READY_TO_SHIP) {

            await this.lockProducts(
                orderItems.map(item => item.productId),
                manager,
            );

            for (const item of orderItems) {

                await this.productVariantsService.restock(
                    item.productId,
                    item.productVariantId,
                    item.quantity,
                    manager,
                    now,
                );
            }

            const redemption = await manager.findOne(
                GreenPointMovementEntity,
                {
                    where: {
                        orderId: order.id,
                        customerId: order.customerId,
                        type: GreenPointMovementType.REDEMPTION,
                    },
                },
            );

            if (redemption) {

                await manager.save(GreenPointMovementEntity, {
                    customerId: order.customerId,
                    type: GreenPointMovementType.REFUND,
                    points: -redemption.points,
                    orderId: order.id,
                    returnId: null,
                    reviewId: null,
                    description: 'Restitución de puntos verdes por cancelación',
                    createdAt: now,
                });
            }
        }

        if (order.paymentStatus === PaymentStatus.PAID) {
            order.paymentStatus = PaymentStatus.REFUNDED;
        }

        order.status = OrderStatus.CANCELLED;
        order.cancelledAt = now;
        order.updatedAt = now;

        await manager.save(OrderEntity, order);

        return OrderMapper.toResponseDto(
            order,
            orderItems,
        );
    }

    private distributeDiscount(items: CheckoutItemResponseDto[], subtotal: number, greenPointsToRedeem: number): void {
        if (greenPointsToRedeem === 0) {
            return;
        }

        const totalSubtotal = BigInt(subtotal);
        const points = BigInt(greenPointsToRedeem);

        const distribution = items.map(item => {

            const numerator =
                points * BigInt(item.subtotal);

            const discount = numerator / totalSubtotal;

            const remainder = numerator % totalSubtotal;

            item.greenPointDiscount = Number(discount);

            return {
                item,
                remainder,
            };
        });

        const assignedDiscount = items.reduce(
            (total, item) =>
                total + item.greenPointDiscount,
            0,
        );

        const remainingDiscount =
            greenPointsToRedeem - assignedDiscount;

        distribution.sort((a, b) => {

            if (a.remainder > b.remainder) {
                return -1;
            }

            if (a.remainder < b.remainder) {
                return 1;
            }

            return a.item.productId - b.item.productId || a.item.variantId - b.item.variantId;
        });

        for (let i = 0; i < remainingDiscount; i++) {
            distribution[i].item.greenPointDiscount++;
        }

        for (const item of items) {
            item.total =
                item.subtotal - item.greenPointDiscount;
        }
    }
}