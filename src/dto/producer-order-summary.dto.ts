import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '../models/order.entity';

export class ProducerOrderSummaryDto {

    @ApiProperty({ example: 21 })
    id: number;

    @ApiProperty({ example: 'BO-003482' })
    orderNumber: string;

    @ApiProperty({ enum: OrderStatus })
    status: OrderStatus;

    @ApiProperty({ example: 1 })
    totalProducts: number;

    @ApiProperty({ example: 2 })
    totalItems: number;

    @ApiProperty({
        example: 12582,
        description: 'Subtotal de los productos del productor',
    })
    subtotal: number;

    @ApiProperty({ type: Date })
    createdAt: Date;

    @ApiProperty({ type: Date })
    updatedAt: Date;
}