import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class ProducerBaseQueryDto extends PaginationDto {

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647,  example: 3, type: Number })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    categoryId?: number;
}
