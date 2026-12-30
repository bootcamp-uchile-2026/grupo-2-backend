import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsIn } from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { ReturnStatus } from '../models/return.entity';

export class ReturnQueryDto extends PaginationDto {

    @ApiPropertyOptional({
        enum: ReturnStatus,
        example: ReturnStatus.REQUESTED,
    })
    @IsOptional()
    @IsEnum(ReturnStatus)
    status?: ReturnStatus;

    @ApiPropertyOptional({ enum: ['id', 'status', 'createdAt', 'updatedAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'status', 'createdAt', 'updatedAt'])
    sortBy: string = 'id';
}