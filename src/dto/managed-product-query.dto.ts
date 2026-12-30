import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, ValidateIf, IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { ProductPublicationStatus } from '../models/product.entity';

export class ManagedProductQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: ProductPublicationStatus })
    @ValidateIf((object, value) => value !== undefined)
    @IsEnum(ProductPublicationStatus)
    publicationStatus?: ProductPublicationStatus;

    @ApiPropertyOptional({ enum: ['id', 'name', 'price', 'finalPrice', 'stock', 'co2Avoided', 'createdAt', 'publicationStatus'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'name', 'price', 'finalPrice', 'stock', 'co2Avoided', 'createdAt', 'publicationStatus'])
    sortBy: string = 'id';
}
