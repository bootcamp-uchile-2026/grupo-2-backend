import { ProductVariantEntity } from './product-variant.entity';
import { Entity, PrimaryGeneratedColumn, Column, Unique, ManyToOne, JoinColumn, Check, Index } from 'typeorm';
import { CartEntity } from './cart.entity';
import { ProductEntity } from './product.entity';

@Entity({ name: 'cart_items' })
@Index('idx_cart_items_product_id', ['productId'])
@Index('idx_cart_items_variant_id', ['productVariantId'])
@Unique('uq_cart_items_variant', ['cartId', 'productVariantId'])
@Check(
    'cart_items_quantity_check',
    '"quantity" >= 1 AND "quantity" <= 3',
)
export class CartItemEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ name: 'cart_id', type: 'integer' })
    cartId: number;

    @Column({ name: 'product_id', type: 'integer' })
    productId: number;

    @Column({ name: 'product_variant_id', type: 'integer' })
    productVariantId: number;

    @Column({ type: 'integer' })
    quantity: number;

    @Column({
        name: 'created_at',
        type: 'timestamptz',
        default: () => 'NOW()',
    })
    createdAt: Date;

    @Column({
        name: 'updated_at',
        type: 'timestamptz',
        default: () => 'NOW()',
    })
    updatedAt: Date;

    @ManyToOne(() => CartEntity, {
        nullable: false,
        onDelete: 'CASCADE',
    })
    @JoinColumn({
        name: 'cart_id',
        foreignKeyConstraintName: 'fk_cart_items_cart',
    })
    cart: CartEntity;

    @ManyToOne(() => ProductEntity, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'product_id',
        foreignKeyConstraintName: 'fk_cart_items_product',
    })
    product: ProductEntity;

    @ManyToOne(() => ProductVariantEntity, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn([
        { name: 'product_id', referencedColumnName: 'productId',
          foreignKeyConstraintName: 'fk_cart_items_variant' },
        { name: 'product_variant_id', referencedColumnName: 'id' },
    ])
    productVariant: ProductVariantEntity;
}