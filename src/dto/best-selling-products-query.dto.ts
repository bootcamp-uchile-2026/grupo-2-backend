import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min, Max } from 'class-validator';
import { LimitQueryDto } from './limit-query.dto';

export class BestSellingProductsQueryDto extends LimitQueryDto {

    @ApiPropertyOptional({
        description: 'Identificador de la categoría',
        example: 9,
        minimum: 1,
        maximum: 2147483647,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    categoryId?: number;
}
