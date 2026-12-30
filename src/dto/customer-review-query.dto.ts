import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class CustomerReviewQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: ['id', 'rating', 'createdAt', 'updatedAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'rating', 'createdAt', 'updatedAt'])
    sortBy: string = 'id';
}
