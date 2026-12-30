import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class CategoryQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: ['id', 'name', 'description'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'name', 'description'])
    sortBy: string = 'id';
}
