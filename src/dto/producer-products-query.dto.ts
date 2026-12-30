import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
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
}
