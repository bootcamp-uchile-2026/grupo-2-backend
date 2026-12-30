import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, ValidateIf } from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { ProductPublicationStatus } from '../models/product.entity';

export class ManagedProductQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: ProductPublicationStatus })
    @ValidateIf((object, value) => value !== undefined)
    @IsEnum(ProductPublicationStatus)
    publicationStatus?: ProductPublicationStatus;
}
