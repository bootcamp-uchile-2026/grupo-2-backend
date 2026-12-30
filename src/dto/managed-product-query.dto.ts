import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, ValidateIf, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { ProductPublicationStatus } from '../models/product.entity';

export class ManagedProductQueryDto extends PaginationDto {

    @ApiPropertyOptional({
        description: 'Buscar por nombre, código de producto o SKU.',
        example: 'PRD-000001',
        maxLength: 200,
    })
    @IsOptional()
    @IsString()
    @MaxLength(200)
    search?: string;

    @ApiPropertyOptional({ enum: ProductPublicationStatus })
    @ValidateIf((object, value) => value !== undefined)
    @IsEnum(ProductPublicationStatus)
    publicationStatus?: ProductPublicationStatus;

    @ApiPropertyOptional({ enum: ['id', 'name', 'price', 'finalPrice', 'stock', 'co2Avoided', 'createdAt', 'publicationStatus'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'name', 'price', 'finalPrice', 'stock', 'co2Avoided', 'createdAt', 'publicationStatus'])
    sortBy: string = 'id';
}
