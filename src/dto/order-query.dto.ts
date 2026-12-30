import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsIn } from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { OrderStatus } from '../models/order.entity';

export class OrderQueryDto extends PaginationDto {

    @ApiPropertyOptional({
        description: 'Estado del pedido',
        enum: OrderStatus,
        example: OrderStatus.DELIVERED,
    })
    @IsOptional()
    @IsEnum(OrderStatus)
    status?: OrderStatus;

    @ApiPropertyOptional({ enum: ['id', 'status', 'createdAt', 'updatedAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'status', 'createdAt', 'updatedAt'])
    sortBy: string = 'id';
}