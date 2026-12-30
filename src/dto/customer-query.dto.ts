import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from './pagination.dto';

export class CustomerQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: ['id', 'firstName', 'lastName', 'email', 'createdAt', 'isActive'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'firstName', 'lastName', 'email', 'createdAt', 'isActive'])
    sortBy: string = 'id';
}
