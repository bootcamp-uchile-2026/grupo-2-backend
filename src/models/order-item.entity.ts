import { FileEntity } from './file.entity';
import { ProductVariantEntity } from './product-variant.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Check, Unique, Index } from 'typeorm';
import { OrderEntity } from './order.entity';
import { ProductEntity } from './product.entity';

@Entity({ name: 'order_items' })
@Index('idx_order_items_product_id', ['productId'])
@Index('idx_order_items_variant_id', ['productVariantId'])
@Index('idx_order_items_primary_image', ['primaryImageFileId'])
@Unique('uq_order_items_variant', ['orderId', 'productVariantId'])
@Check(
    'order_items_quantity_check',
    '"quantity" >= 1 AND "quantity" <= 3',
)
@Check('order_items_unit_price_check', '"unit_price" > 0')
@Check('chk_order_items_original_price', '"original_unit_price" >= "unit_price"')
@Check('order_items_unit_co2_avoided_check', '"unit_co2_avoided" >= 0')
@Check('order_items_unit_green_points_check', '"unit_green_points" >= 0')
@Check(
    'chk_order_items_discount',
    `green_point_discount >= 0
    AND green_point_discount <= quantity::BIGINT * unit_price`,
)
export class OrderItemEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ name: 'order_id' })
    orderId: number;

    @Column({ name: 'product_id' })
    productId: number;

    @Column({ name: 'product_variant_id', type: 'integer' })
    productVariantId: number;

    @Column({ name: 'product_name', length: 200 })
    productName: string;

    @Column({
        name: 'product_description',
        type: 'text',
    })
    productDescription: string;

    @Column({ name: 'primary_image_file_id', type: 'uuid', nullable: true })
    primaryImageFileId: string | null;

    @Column({ name: 'product_category_name', type: 'varchar', length: 100, nullable: true })
    productCategoryName: string | null;

    @Column({ name: 'product_details', type: 'jsonb', nullable: true })
    productDetails: Record<string, string | number | null> | null;

    @Column({
        name: 'product_size',
        type: 'varchar',
        length: 50,
        nullable: true,
    })
    productSize: string | null;

    @Column({
        name: 'product_color',
        type: 'varchar',
        length: 50,
        nullable: true,
    })
    productColor: string | null;

    @Column({
        name: 'product_material',
        type: 'varchar',
        length: 150,
        nullable: true,
    })
    productMaterial: string | null;

    @Column({ type: 'integer' })
    quantity: number;

    @Column({
        name: 'unit_price',
        type: 'integer',
    })
    unitPrice: number;

    @Column({
        name: 'original_unit_price',
        type: 'integer',
    })
    originalUnitPrice: number;

    @Column({
        name: 'unit_co2_avoided',
        type: 'numeric',
        precision: 10,
        scale: 4,
    })
    unitCo2Avoided: string;

    @Column({
        name: 'unit_green_points',
        type: 'integer',
    })
    unitGreenPoints: number;

    @Column({
        name: 'green_point_discount',
        type: 'integer',
        default: 0,
    })
    greenPointDiscount: number;

    @ManyToOne(() => FileEntity, { nullable: true, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'primary_image_file_id', foreignKeyConstraintName: 'fk_order_items_primary_image' })
    primaryImageFile: FileEntity | null;

    @ManyToOne(() => OrderEntity, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'order_id',
        foreignKeyConstraintName: 'fk_order_items_order',
    })
    order: OrderEntity;

    @ManyToOne(() => ProductEntity, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'product_id',
        foreignKeyConstraintName: 'fk_order_items_product',
    })
    product: ProductEntity;

    @ManyToOne(() => ProductVariantEntity, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn([
        { name: 'product_id', referencedColumnName: 'productId',
          foreignKeyConstraintName: 'fk_order_items_variant' },
        { name: 'product_variant_id', referencedColumnName: 'id' },
    ])
    productVariant: ProductVariantEntity;
}