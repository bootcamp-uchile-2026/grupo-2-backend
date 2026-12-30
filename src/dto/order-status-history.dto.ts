import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '../models/order.entity';

export class OrderStatusHistoryDto {

    @ApiProperty({ enum: OrderStatus, nullable: true })
    previousStatus: OrderStatus | null;

    @ApiProperty({ enum: OrderStatus })
    status: OrderStatus;

    @ApiProperty({ type: Date })
    createdAt: Date;
}
