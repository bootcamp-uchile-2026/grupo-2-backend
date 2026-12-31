import { ProductVariantDto } from './product-variant.dto';
import { ApiProperty } from '@nestjs/swagger';
import { ProductSummaryDto } from './product-summary.dto';

export class ProductDetailDto extends ProductSummaryDto {
  @ApiProperty({
    example: 'Producto elaborado artesanalmente.',
  })
  description!: string;

  @ApiProperty({ type: [String], example: ['Yute', 'Madera reciclada'] })
  materials!: string[];

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Elaborado artesanalmente.',
  })
  productionProcess!: string | null;

  @ApiProperty({
    example: 'Alimentos',
  })
  categoryName!: string;

  @ApiProperty({
    type: [String],
    description: 'Identificadores de archivos de imágenes',
    example: [],
  })
  imageFileIds!: string[];

  @ApiProperty({ type: [String] })
  imageUrls!: string[];

  @ApiProperty({
    type: Object,
    nullable: true,
    example: {
      weightG: 500,
      ingredients: 'Ingredientes naturales',
    },
    description: 'Características específicas de la categoría',
  })
  details!: Record<string, string | number | null> | null;

  @ApiProperty({ type: [ProductVariantDto] })
  variants!: ProductVariantDto[];
}
