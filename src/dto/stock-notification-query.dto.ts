import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, Min, Max, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from './pagination.dto';
import { StockNotificationStatus } from '../models/stock-notification.entity';

export class StockNotificationQueryDto extends PaginationDto {

    @ApiPropertyOptional({
        enum: StockNotificationStatus,
        example: StockNotificationStatus.PENDING,
    })
    @IsOptional()
    @IsEnum(StockNotificationStatus)
    status?: StockNotificationStatus;

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647,  example: 41 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    productId?: number;

    @ApiPropertyOptional({ enum: ['id', 'createdAt', 'notifiedAt', 'status'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'createdAt', 'notifiedAt', 'status'])
    sortBy: string = 'id';
}
