import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsOptional, IsString, IsInt, Min, MaxLength, IsBoolean, IsArray, ArrayUnique, IsNumber, Max, IsIn } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class ProductQueryDto extends PaginationDto {

    @ApiPropertyOptional({ maxLength: 200,  description: 'Texto para buscar productos por nombre', example: 'polera' })
    @IsOptional()
    @IsString()
    @MaxLength(200)
    search?: string;

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647,  description: 'Identificador de la categoría', example: 9, type: Number })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    categoryId?: number;

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647,  description: 'Identificador del productor', example: 9, type: Number })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    producerId?: number;

    @ApiPropertyOptional({ minimum: 0, maximum: 2147483647,  description: 'Precio efectivo mínimo', example: 3000, type: Number })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(2147483647)
    minPrice?: number;

    @ApiPropertyOptional({ minimum: 0, maximum: 2147483647,  description: 'Precio efectivo máximo', example: 15000, type: Number })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(2147483647)
    maxPrice?: number;

    @ApiPropertyOptional({ description: 'Filtrar por disponibilidad de stock', example: true, type: Boolean })
    @IsOptional()
    @Transform(({ value }) => value === 'true' ? true : value === 'false' ? false : value)
    @IsBoolean()
    available?: boolean;

    @ApiPropertyOptional({ description: 'Filtrar por ofertas vigentes', example: true, type: Boolean })
    @IsOptional()
    @Transform(({ value }) => value === 'true' ? true : value === 'false' ? false : value)
    @IsBoolean()
    onSale?: boolean;

    @ApiPropertyOptional({  description: 'Identificadores de atributos de sustentabilidad separados por comas', example: '11,12', type: String })
    @IsOptional()
    @Transform(({ value }) => {
        const values = Array.isArray(value) ? value : [value];
        return values.flatMap(item => String(item).split(',')).map(item => Number(item));
    })
    @IsArray()
    @ArrayUnique()
    @IsInt({ each: true })
    @Min(1, { each: true })
    @Max(2147483647, { each: true })
    sustainabilityAttributeIds?: number[];

    @ApiPropertyOptional({ minimum: 0,  description: 'Peso mínimo en gramos', example: 100 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    minWeightG?: number;

    @ApiPropertyOptional({ minimum: 0,  description: 'Peso máximo en gramos', example: 1000 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    maxWeightG?: number;

    @ApiPropertyOptional({ minimum: 0,  description: 'Volumen mínimo en mililitros', example: 100 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    minVolumeMl?: number;

    @ApiPropertyOptional({ minimum: 0,  description: 'Volumen máximo en mililitros', example: 500 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    maxVolumeMl?: number;

    @ApiPropertyOptional({ maxLength: 100,  description: 'Tipo de piel', example: 'Sensible' })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    skinType?: string;

    @ApiPropertyOptional({ maxLength: 150,  description: 'Material del producto', example: 'Algodón' })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    material?: string;

    @ApiPropertyOptional({ maxLength: 100,  description: 'Tipo de uso', example: 'Exterior' })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    usageType?: string;

    @ApiPropertyOptional({ maxLength: 150,  description: 'Superficie de aplicación', example: 'Madera' })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    applicationSurface?: string;

    @ApiPropertyOptional({ maxLength: 100,  description: 'Fragancia', example: 'Lavanda' })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    fragrance?: string;

    @ApiPropertyOptional({ maxLength: 100,  description: 'Formato del producto', example: 'Vela' })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    format?: string;

    @ApiPropertyOptional({ maxLength: 50,  description: 'Talla del producto', example: 'M' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    productSize?: string;

    @ApiPropertyOptional({ maxLength: 50,  description: 'Color del producto', example: 'Verde' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    color?: string;

    @ApiPropertyOptional({ maxLength: 50,  description: 'Tipo de mascota', example: 'Perro' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    petType?: string;

    @ApiPropertyOptional({ enum: ['id', 'name', 'price', 'finalPrice', 'stock', 'co2Avoided', 'createdAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'name', 'price', 'finalPrice', 'stock', 'co2Avoided', 'createdAt'])
    sortBy: string = 'id';
}