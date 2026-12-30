import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsIn } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class ProducerProductsQueryDto extends PaginationDto {

    @ApiPropertyOptional({
        type: Boolean,
        example: true,
        description: 'Filtrar productos destacados del productor.',
    })
    @IsOptional()
    @Transform(({ value }) => value === 'true' ? true : value === 'false' ? false : value)
    @IsBoolean()
    featured?: boolean;

    @ApiPropertyOptional({ enum: ['id', 'name', 'price', 'finalPrice', 'stock', 'co2Avoided', 'createdAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'name', 'price', 'finalPrice', 'stock', 'co2Avoided', 'createdAt'])
    sortBy: string = 'id';
}
