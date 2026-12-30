import { UpdateProductVariantDto } from './update-product-variant.dto';
import { ProductPublicationStatus } from '../models/product.entity';
import {ApiPropertyOptional} from '@nestjs/swagger';
import { IsString,IsNotEmpty,MaxLength,IsInt,IsNumber, Min,Max,IsEnum,IsOptional,IsArray,ArrayUnique,IsObject,IsDateString,ValidateNested,ValidateIf, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ArrayMaxSize, Matches } from 'class-validator';
import { ProductSpecializedDetailsDto }from './product-specialized-details.dto';

export class UpdateProductDto {

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647,  example: 9 })
    @ValidateIf((object, value) => value !== undefined)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    categoryId?: number;


    @ApiPropertyOptional({ maxLength: 200,
        example: 'Miel artesanal 500 g',
    })
    @ValidateIf((object, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    name?: string;

    @ApiPropertyOptional({
        example: 'Nueva descripción del producto.',
    })
    @ValidateIf((object, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    description?: string;

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647,  example: 7490 })
    @ValidateIf((object, value) => value !== undefined)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    price?: number;

    @ApiPropertyOptional({ minimum: 0, maximum: 2147483647,  example: 15 })
    @ValidateIf((object, value) => value !== undefined)
    @IsInt()
    @Min(0)
    @Max(2147483647)
    stock?: number;

    @ApiPropertyOptional({ minimum: 0, maximum: 999999.9999,  example: 3.2500 })
    @ValidateIf((object, value) => value !== undefined)
    @IsNumber({ maxDecimalPlaces: 4 })
    @Min(0)
    @Max(999999.9999)
    co2Avoided?: number;

    @ApiPropertyOptional({ enum: ProductPublicationStatus })
    @ValidateIf((object, value) => value !== undefined)
    @IsEnum(ProductPublicationStatus)
    publicationStatus?: ProductPublicationStatus;

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647, type: Number,
        example: 5990,
        nullable: true,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(2147483647)
    offerPrice?: number | null;

    @ApiPropertyOptional({ format: 'date-time', type: String,
        example: '2026-11-20T00:00:00-03:00',
        nullable: true,
    })
    @IsOptional()
    @IsDateString({ strict: true })
    offerStartAt?: string | null;

    @ApiPropertyOptional({ format: 'date-time', type: String,
        example: '2026-11-30T23:59:00-03:00',
        nullable: true,
    })
    @IsOptional()
    @IsDateString({ strict: true })
    offerEndAt?: string | null;

    @ApiPropertyOptional({ uniqueItems: true,
        type: [Number],
        example: [11, 12],
    })
    @ValidateIf((object, value) => value !== undefined)
    @IsArray()
    @ArrayUnique()
    @IsInt({ each: true })
    @Min(1, { each: true })
    @Max(2147483647, { each: true })
    sustainabilityAttributeIds?: number[];

    @ApiPropertyOptional({ uniqueItems: true,  type: [String], example: ['Yute', 'Madera reciclada'], maxItems: 30 })
    @ValidateIf((object, value) => value !== undefined)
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
    @ValidateIf((object, value) => value !== undefined)
    @IsObject()
    @ValidateNested()
    @Type(() => ProductSpecializedDetailsDto)
    details?: ProductSpecializedDetailsDto;

    @ApiPropertyOptional({ type: [UpdateProductVariantDto], maxItems: 100 })
    @ValidateIf((object, value) => value !== undefined)
    @IsArray()
    @ArrayMaxSize(100)
    @ValidateNested({ each: true })
    @Type(() => UpdateProductVariantDto)
    variants?: UpdateProductVariantDto[];

    @ApiPropertyOptional({
        example: false,
        description: 'Mostrar el producto como destacado en el perfil público del productor.',
    })
    @ValidateIf((object, value) => value !== undefined)
    @IsBoolean()
    isFeatured?: boolean;
}
