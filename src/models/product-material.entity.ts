import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Check, Unique } from 'typeorm';
import { ProductEntity } from './product.entity';

@Entity({ name: 'product_materials' })
@Check('chk_product_materials_display_order', '"display_order" > 0')
@Check('chk_product_materials_name', 'length(trim("name")) > 0')
@Unique('uq_product_materials_display_order', ['productId', 'displayOrder'])
@Unique('uq_product_materials_name', ['productId', 'name'])
export class ProductMaterialEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ name: 'product_id' })
    productId: number;

    @Column({ length: 150 })
    name: string;

    @Column({ name: 'display_order', type: 'integer' })
    displayOrder: number;

    @ManyToOne(() => ProductEntity, {
        nullable: false,
        onDelete: 'CASCADE',
    })
    @JoinColumn({
        name: 'product_id',
        foreignKeyConstraintName: 'fk_product_materials_product',
    })
    product: ProductEntity;
}
