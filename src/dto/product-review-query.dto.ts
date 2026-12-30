import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class ProductReviewQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: ['id', 'rating', 'createdAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'rating', 'createdAt'])
    sortBy: string = 'id';
}
