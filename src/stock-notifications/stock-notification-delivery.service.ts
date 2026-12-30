import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { MailService } from '../common/mail/mail.service';
import { StockNotificationEntity, StockNotificationStatus } from '../models/stock-notification.entity';

@Injectable()
export class StockNotificationDeliveryService implements OnModuleInit, OnModuleDestroy {

    private readonly logger = new Logger(StockNotificationDeliveryService.name);

    constructor(
        private readonly dataSource: DataSource,
        private readonly mailService: MailService,
    ) {}

    private timer?: ReturnType<typeof setInterval>;
    private processing = false;

    onModuleInit(): void {
        this.timer = setInterval(() => {
            void this.processScheduled();
        }, 60000);
    }

    onModuleDestroy(): void {
        if (this.timer) {
            clearInterval(this.timer);
        }
    }

    private async processScheduled(): Promise<void> {

        if (this.processing) {
            return;
        }

        this.processing = true;

        try {
            await this.processPending();
        } finally {
            this.processing = false;
        }
    }

    async processPending(productIds?: number[]): Promise<void> {

        if (!this.mailService.isConfigured()) {
            return;
        }

        if (productIds !== undefined && productIds.length === 0) {
            return;
        }

        try {
            const rows = await this.availableNotifications(this.dataSource.manager, productIds)
                .select('notification.id', 'id')
                .orderBy('notification.id', 'ASC')
                .limit(100)
                .getRawMany<{ id: number }>();

            for (const row of rows) {
                await this.deliver(Number(row.id));
            }

        } catch {
            this.logger.warn('No fue posible procesar las notificaciones de reposicion.');
        }
    }

    private availableNotifications(manager: EntityManager, productIds?: number[]) {

        const qb = manager.createQueryBuilder(StockNotificationEntity, 'notification')
            .innerJoin('notification.product', 'product')
            .innerJoin('product.producer', 'producer')
            .innerJoin('producer.user', 'producerUser')
            .innerJoin('notification.customer', 'customer')
            .innerJoin('customer.user', 'customerUser')
            .where('notification.status = :status', { status: StockNotificationStatus.PENDING })
            .andWhere("product.publication_status = 'PUBLISHED'")
            .andWhere('product.deleted_at IS NULL')
            .andWhere("producerUser.role = 'PRODUCER'")
            .andWhere('producerUser.is_active = true')
            .andWhere("customerUser.role = 'CUSTOMER'")
            .andWhere('customerUser.is_active = true')
            .andWhere(`EXISTS (
                SELECT 1 FROM product_variants pv
                WHERE pv.product_id = notification.product_id
                AND pv.is_active = true
                AND pv.stock > 0
                AND (
                    notification.product_variant_id IS NULL
                    OR pv.id = notification.product_variant_id
                )
            )`);

        if (productIds !== undefined) {
            qb.andWhere('notification.productId IN (:...productIds)', { productIds });
        }

        return qb;
    }

    private async deliver(notificationId: number): Promise<void> {

        try {
            await this.dataSource.transaction(async manager => {

                const notification = await manager.createQueryBuilder(StockNotificationEntity, 'notification')
                    .where('notification.id = :notificationId', { notificationId })
                    .andWhere('notification.status = :status', { status: StockNotificationStatus.PENDING })
                    .setLock('pessimistic_write')
                    .setOnLocked('skip_locked')
                    .getOne();

                if (!notification) {
                    return;
                }

                const available = await this.availableNotifications(manager)
                    .andWhere('notification.id = :notificationId', { notificationId })
                    .getExists();

                if (!available) {
                    return;
                }

                const details = await manager.findOne(StockNotificationEntity, {
                    where: { id: notificationId },
                    relations: {
                        customer: { user: true },
                        product: true,
                        productVariant: true,
                    },
                });

                if (!details?.customer.user.isActive) {
                    return;
                }

                const options = [
                    details.productVariant?.size ? `Talla: ${details.productVariant.size}` : null,
                    details.productVariant?.color ? `Color: ${details.productVariant.color}` : null,
                ].filter(Boolean).join('\n');

                const text = [
                    `Hola, ${details.customer.user.firstName}:`,
                    '',
                    `El producto "${details.product.name}" vuelve a estar disponible en BuenOrigen.`,
                    options,
                    '',
                    'Ya puedes consultar su disponibilidad en nuestra tienda.',
                    '',
                    'Equipo BuenOrigen',
                ].filter(line => line !== null).join('\n');

                await this.mailService.sendMail(
                    details.customer.user.email,
                    'Tu producto vuelve a estar disponible - BuenOrigen',
                    text,
                );

                notification.status = StockNotificationStatus.NOTIFIED;
                notification.notifiedAt = new Date();

                await manager.save(StockNotificationEntity, notification);
            });

        } catch {
            this.logger.warn(`No fue posible enviar la notificacion de reposicion ${notificationId}.`);
        }
    }
}
