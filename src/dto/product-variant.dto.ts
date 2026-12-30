import { ApiProperty } from '@nestjs/swagger';

export class ProductVariantDto {

    @ApiProperty({ example: 1 })
    id: number;

    @ApiProperty({ example: 'BO-000001-000055', readOnly: true })
    sku: string;

    @ApiProperty({ example: 65 })
    productId: number;

    @ApiProperty({ type: String, nullable: true, example: 'M' })
    size: string | null;

    @ApiProperty({ type: String, nullable: true, example: 'Verde' })
    color: string | null;

    @ApiProperty({ example: 10 })
    stock: number;

    @ApiProperty({ example: true })
    isActive: boolean;

    @ApiProperty({ example: true })
    available: boolean;
}
