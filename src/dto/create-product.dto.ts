import { CreateProductVariantDto } from './create-product-variant.dto';
import { ProductPublicationStatus } from '../models/product.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsInt,
  IsNumber,
  Min,
  Max,
  IsEnum,
  IsOptional,
  IsArray,
  ArrayUnique,
  IsObject,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ArrayMaxSize, Matches } from 'class-validator';
import { ProductSpecializedDetailsDto } from './product-specialized-details.dto';

import { ValidateIf } from 'class-validator';

export class CreateProductDto {
  @ApiPropertyOptional({ minimum: 1, maximum: 2147483647, example: 9 })
  @ValidateIf(
    (object: CreateProductDto, value: unknown) =>
      value !== undefined || object.publicationStatus !== ProductPublicationStatus.DRAFT,
  )
  @IsInt()
  @Min(1)
  @Max(2147483647)
  categoryId?: number;

  @ApiPropertyOptional({ maxLength: 200, example: 'Miel artesanal 500 g' })
  @ValidateIf(
    (object: CreateProductDto, value: unknown) =>
      value !== undefined || object.publicationStatus !== ProductPublicationStatus.DRAFT,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name?: string;

  @ApiPropertyOptional({
    example: 'Miel natural de producción sustentable.',
  })
  @ValidateIf(
    (object: CreateProductDto, value: unknown) =>
      value !== undefined || object.publicationStatus !== ProductPublicationStatus.DRAFT,
  )
  @IsString()
  @IsNotEmpty()
  description?: string;

  @ApiPropertyOptional({ minimum: 1, maximum: 2147483647, example: 6990 })
  @ValidateIf(
    (object: CreateProductDto, value: unknown) =>
      value !== undefined || object.publicationStatus !== ProductPublicationStatus.DRAFT,
  )
  @IsInt()
  @Min(1)
  @Max(2147483647)
  price?: number;

  @ApiPropertyOptional({
    minimum: 0,
    maximum: 2147483647,
    example: 20,
    description: 'Stock de la variante única cuando no se proporcionan variantes.',
  })
  @ValidateIf(
    (object: CreateProductDto, value: unknown) =>
      value !== undefined ||
      (object.publicationStatus !== ProductPublicationStatus.DRAFT && object.variants === undefined),
  )
  @IsInt()
  @Min(0)
  @Max(2147483647)
  stock?: number;

  @ApiPropertyOptional({ example: 3.0562, minimum: 0, maximum: 999999.9999 })
  @ValidateIf(
    (object: CreateProductDto, value: unknown) =>
      value !== undefined || object.publicationStatus !== ProductPublicationStatus.DRAFT,
  )
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  @Max(999999.9999)
  co2Avoided?: number;

  @ApiPropertyOptional({
    enum: [ProductPublicationStatus.DRAFT, ProductPublicationStatus.PUBLISHED],
    default: ProductPublicationStatus.PUBLISHED,
    description:
      'Los borradores pueden omitir campos comerciales. Para publicar se requiere categoría, nombre, descripción, precio, CO2 evitado y al menos una variante activa, que puede tener stock cero.',
  })
  @ValidateIf((object: CreateProductDto, value: unknown) => value !== undefined)
  @IsEnum(ProductPublicationStatus)
  publicationStatus?: ProductPublicationStatus;

  @ApiPropertyOptional({ uniqueItems: true, type: [Number], example: [11, 12] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(2147483647, { each: true })
  sustainabilityAttributeIds?: number[];

  @ApiPropertyOptional({ uniqueItems: true, type: [String], example: ['Yute', 'Madera reciclada'], maxItems: 30 })
  @ValidateIf((object: CreateProductDto, value: unknown) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(30)
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(150, { each: true })
  @Matches(/\S/, { each: true })
  materials?: string[];

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    maxLength: 5000,
    pattern: '\\S',
    example: 'Elaborado artesanalmente.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  @Matches(/\S/)
  productionProcess?: string | null;

  @ApiPropertyOptional({
    type: ProductSpecializedDetailsDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ProductSpecializedDetailsDto)
  details?: ProductSpecializedDetailsDto;

  @ApiPropertyOptional({ type: [CreateProductVariantDto], maxItems: 100 })
  @ValidateIf((object: CreateProductDto, value: unknown) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CreateProductVariantDto)
  variants?: CreateProductVariantDto[];

  @ApiPropertyOptional({
    example: false,
    description: 'Mostrar el producto como destacado en el perfil público del productor.',
  })
  @ValidateIf((object: CreateProductDto, value: unknown) => value !== undefined)
  @IsBoolean()
  isFeatured?: boolean;
}
