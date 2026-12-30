import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Check } from 'typeorm';
import { ProducerEntity } from './producer.entity';
import { CategoryEntity } from './category.entity';

export enum ProductPublicationStatus {
    DRAFT = 'DRAFT',
    PUBLISHED = 'PUBLISHED',
    UNPUBLISHED = 'UNPUBLISHED',
    ARCHIVED = 'ARCHIVED',
}

@Entity({ name: 'products' })
@Check('products_price_check', '"price" > 0')
@Check('products_stock_check', '"stock" >= 0')
@Check('products_co2_avoided_check', '"co2_avoided" >= 0')
@Check(
    'chk_products_offer',
    `(
        offer_price IS NULL
        AND offer_start_at IS NULL
        AND offer_end_at IS NULL
    )
    OR
    (
        offer_price IS NOT NULL
        AND offer_start_at IS NOT NULL
        AND offer_end_at IS NOT NULL
        AND offer_price > 0
        AND price IS NOT NULL
        AND offer_price < price
        AND offer_end_at > offer_start_at
    )`,
)
@Check(
    'chk_products_publication_requirements',
    `publication_status = 'DRAFT' OR (
        category_id IS NOT NULL
        AND name IS NOT NULL
        AND length(btrim(name)) > 0
        AND description IS NOT NULL
        AND length(btrim(description)) > 0
        AND price IS NOT NULL
        AND stock IS NOT NULL
        AND co2_avoided IS NOT NULL
    )`,
)
export class ProductEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ name: 'producer_id' })
    producerId: number;

    @Column({ name: 'category_id', type: 'integer', nullable: true })
    categoryId: number | null;

    @Column({ type: 'varchar', length: 200, nullable: true })
    name: string | null;

    @Column({ type: 'text', nullable: true })
    description: string | null;

    @Column({ name: 'production_process', type: 'text', nullable: true })
    productionProcess: string | null;

    @Column({ type: 'integer', nullable: true })
    price: number | null;

    @Column({
        name: 'offer_price',
        type: 'integer',
        nullable: true,
    })
    offerPrice: number | null;

    @Column({
        name: 'offer_start_at',
        type: 'timestamptz',
        nullable: true,
    })
    offerStartAt: Date | null;

    @Column({
        name: 'offer_end_at',
        type: 'timestamptz',
        nullable: true,
    })
    offerEndAt: Date | null;

    @Column({ type: 'integer', nullable: true })
    stock: number | null;

    @Column({
        name: 'co2_avoided',
        type: 'numeric',
        precision: 10,
        scale: 4,
        nullable: true,
    })
    co2Avoided: string | null;

    @Column({
        name: 'publication_status',
        type: 'enum',
        enum: ProductPublicationStatus,
        enumName: 'product_publication_status_enum',
        default: ProductPublicationStatus.PUBLISHED,
    })
    publicationStatus: ProductPublicationStatus;

    @Column({ name: 'deleted_at', type: 'timestamptz', nullable: true })
    deletedAt: Date | null;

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

    @ManyToOne(() => ProducerEntity, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'producer_id',
        foreignKeyConstraintName: 'fk_products_producer',
    })
    producer: ProducerEntity;

    @ManyToOne(() => CategoryEntity, {
        nullable: true,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'category_id',
        foreignKeyConstraintName: 'fk_products_category',
    })
    category: CategoryEntity | null;
}

export type CompleteProduct = ProductEntity & {
    categoryId: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    co2Avoided: string;
};

export function isCompleteProduct(product: ProductEntity): product is CompleteProduct {
    return product.categoryId !== null &&
        Number.isInteger(product.categoryId) &&
        product.categoryId > 0 &&
        product.name !== null &&
        product.name.trim().length > 0 &&
        product.description !== null &&
        product.description.trim().length > 0 &&
        product.price !== null &&
        Number.isInteger(product.price) &&
        product.price > 0 &&
        product.stock !== null &&
        Number.isInteger(product.stock) &&
        product.stock >= 0 &&
        product.co2Avoided !== null &&
        Number.isFinite(Number(product.co2Avoided)) &&
        Number(product.co2Avoided) >= 0;
}
