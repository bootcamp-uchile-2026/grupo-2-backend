import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min, Max } from 'class-validator';

export class LimitQueryDto {

    @ApiPropertyOptional({
        description: 'Cantidad máxima de productos a devolver',
        minimum: 1,
        maximum: 100,
        default: 5,
        example: 5,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    size: number = 5;
}
