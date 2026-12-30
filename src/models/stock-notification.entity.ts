import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index, Check } from 'typeorm';
import { CustomerEntity } from './customer.entity';
import { ProductEntity } from './product.entity';
import { ProductVariantEntity } from './product-variant.entity';

export enum StockNotificationStatus {
    PENDING = 'PENDING',
    NOTIFIED = 'NOTIFIED',
    CANCELLED = 'CANCELLED',
}

@Entity({ name: 'stock_notifications' })
@Check('chk_stock_notifications_status', `
    (status = 'PENDING' AND notified_at IS NULL AND cancelled_at IS NULL)
    OR (status = 'NOTIFIED' AND notified_at IS NOT NULL AND cancelled_at IS NULL)
    OR (status = 'CANCELLED' AND notified_at IS NULL AND cancelled_at IS NOT NULL)
`)
@Index('idx_stock_notifications_customer', ['customerId'])
@Index('idx_stock_notifications_variant', ['productVariantId'])
@Index('idx_stock_notifications_pending_product', { synchronize: false })
@Index('uq_stock_notifications_pending', { synchronize: false })
@Index('idx_stock_notifications_product', ['productId'])
export class StockNotificationEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ name: 'customer_id', type: 'integer' })
    customerId: number;

    @Column({ name: 'product_id', type: 'integer' })
    productId: number;

    @Column({ name: 'product_variant_id', type: 'integer', nullable: true })
    productVariantId: number | null;

    @Column({
        type: 'enum',
        enum: StockNotificationStatus,
        enumName: 'stock_notification_status',
        default: StockNotificationStatus.PENDING,
    })
    status: StockNotificationStatus;

    @Column({ name: 'created_at', type: 'timestamptz', default: () => 'NOW()' })
    createdAt: Date;

    @Column({ name: 'notified_at', type: 'timestamptz', nullable: true })
    notifiedAt: Date | null;

    @Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true })
    cancelledAt: Date | null;

    @ManyToOne(() => CustomerEntity, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({
        name: 'customer_id',
        foreignKeyConstraintName: 'fk_stock_notifications_customer',
    })
    customer: CustomerEntity;

    @ManyToOne(() => ProductEntity, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({
        name: 'product_id',
        foreignKeyConstraintName: 'fk_stock_notifications_product',
    })
    product: ProductEntity;

    @ManyToOne(() => ProductVariantEntity, { nullable: true, onDelete: 'RESTRICT' })
    @JoinColumn([
        {
            name: 'product_id',
            referencedColumnName: 'productId',
            foreignKeyConstraintName: 'fk_stock_notifications_variant',
        },
        {
            name: 'product_variant_id',
            referencedColumnName: 'id',
        },
    ])
    productVariant: ProductVariantEntity | null;
}
