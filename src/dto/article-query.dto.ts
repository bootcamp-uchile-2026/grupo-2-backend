import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class ArticleQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: ['id', 'title', 'publishedAt', 'createdAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'title', 'publishedAt', 'createdAt'])
    sortBy: string = 'id';
}
