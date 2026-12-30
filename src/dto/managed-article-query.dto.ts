import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class ManagedArticleQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: ['id', 'title', 'status', 'publishedAt', 'createdAt', 'updatedAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'title', 'status', 'publishedAt', 'createdAt', 'updatedAt'])
    sortBy: string = 'id';
}
