import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { OrderReportReason, OrderReportStatus } from '../models/order-report.entity';

export class OrderReportQueryDto extends PaginationDto {

    @ApiPropertyOptional({ enum: OrderReportStatus })
    @IsOptional()
    @IsEnum(OrderReportStatus)
    status?: OrderReportStatus;

    @ApiPropertyOptional({ enum: OrderReportReason })
    @IsOptional()
    @IsEnum(OrderReportReason)
    reason?: OrderReportReason;
}
