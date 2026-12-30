import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class GreenPointMovementQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: ['id', 'type', 'points', 'createdAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'type', 'points', 'createdAt'])
    sortBy: string = 'id';
}
