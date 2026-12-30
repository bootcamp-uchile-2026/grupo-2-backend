import { ApiProperty, OmitType } from '@nestjs/swagger';
import { ProductSummaryDto } from './product-summary.dto';
import { ProductPublicationStatus } from '../models/product.entity';

export class ManagedProductSummaryDto extends OmitType(ProductSummaryDto, [
    'name', 'categoryId', 'price', 'finalPrice', 'stock', 'co2Avoided', 'greenPoints',
] as const) {

    @ApiProperty({ type: String, nullable: true })
    name: string | null;

    @ApiProperty({ type: Number, nullable: true })
    categoryId: number | null;

    @ApiProperty({ type: Number, nullable: true })
    price: number | null;

    @ApiProperty({ type: Number, nullable: true })
    finalPrice: number | null;

    @ApiProperty({ type: Number, nullable: true })
    stock: number | null;

    @ApiProperty({ type: Number, nullable: true })
    co2Avoided: number | null;

    @ApiProperty({ type: Number, nullable: true })
    greenPoints: number | null;

    @ApiProperty({ enum: ProductPublicationStatus })
    publicationStatus: ProductPublicationStatus;
}
