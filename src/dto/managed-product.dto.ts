import { ProductVariantDto } from './product-variant.dto';
import { ManagedProductSummaryDto } from './managed-product-summary.dto';
import { ApiProperty } from '@nestjs/swagger';
import { ProductImageDto } from './product-image.dto';

export class ManagedProductDto extends ManagedProductSummaryDto {

    @ApiProperty({ type: String, nullable: true })
    description: string | null;

    @ApiProperty({ type: String, nullable: true })
    categoryName: string | null;

    @ApiProperty({ type: [String] })
    materials: string[];

    @ApiProperty({ type: String, nullable: true })
    productionProcess: string | null;

    @ApiProperty({ type: [String] })
    imageFileIds: string[];

    @ApiProperty({ type: [String] })
    imageUrls: string[];

    @ApiProperty({ type: Object, nullable: true })
    details: Record<string, string | number | null> | null;

    @ApiProperty({
        type: Number,
        example: 5990,
        nullable: true,
    })
    configuredOfferPrice: number | null;

    @ApiProperty({
        type: String,
        format: 'date-time',
        nullable: true,
    })
    offerStartAt: Date | null;

    @ApiProperty({
        type: String,
        format: 'date-time',
        nullable: true,
    })
    offerEndAt: Date | null;

    @ApiProperty({
        type: [Number],
        example: [11, 12],
    })
    sustainabilityAttributeIds: number[];

    @ApiProperty({
        type: [ProductImageDto],
        description: 'Imágenes asociadas al producto',
    })
    images: ProductImageDto[];

    @ApiProperty({ type: [ProductVariantDto] })
    variants: ProductVariantDto[];
}