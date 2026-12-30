import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, Min, Max } from 'class-validator';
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

    @ApiPropertyOptional({ example: 41 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    productId?: number;
}
