import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Check, Index, Unique } from 'typeorm';
import { ProductEntity } from './product.entity';

@Entity({ name: 'product_variants' })
@Index('uq_product_variants_normalized_combination', { synchronize: false })
@Check('product_variants_stock_check', '"stock" >= 0')
@Check('chk_product_variants_size', 'size IS NULL OR length(btrim(size)) > 0')
@Check('chk_product_variants_color', 'color IS NULL OR length(btrim(color)) > 0')
@Unique('uq_product_variants_sku', ['sku'])
@Unique('uq_product_variants_product_identity', ['productId', 'id'])

@Index('idx_product_variants_product_id', ['productId'])
export class ProductVariantEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({
        type: 'varchar',
        length: 30,
        asExpression: "'BO-' || LPAD(product_id::text, GREATEST(6, LENGTH(product_id::text)), '0') || '-' || LPAD(id::text, GREATEST(6, LENGTH(id::text)), '0')",
        generatedType: 'STORED',
        insert: false,
        update: false,
    })
    sku: string;

    @Column({ name: 'product_id', type: 'integer' })
    productId: number;

    @Column({ type: 'varchar', length: 50, nullable: true })
    size: string | null;

    @Column({ type: 'varchar', length: 50, nullable: true })
    color: string | null;

    @Column({ type: 'integer' })
    stock: number;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @Column({ name: 'created_at', type: 'timestamptz', default: () => 'NOW()' })
    createdAt: Date;

    @Column({ name: 'updated_at', type: 'timestamptz', default: () => 'NOW()' })
    updatedAt: Date;

    @ManyToOne(() => ProductEntity, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'product_id',
        foreignKeyConstraintName: 'fk_product_variants_product',
    })
    product: ProductEntity;
}
