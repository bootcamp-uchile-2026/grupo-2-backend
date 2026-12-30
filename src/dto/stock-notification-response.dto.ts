import { ApiProperty } from '@nestjs/swagger';
import { StockNotificationStatus } from '../models/stock-notification.entity';

export class StockNotificationResponseDto {

    @ApiProperty({ example: 1 })
    id: number;

    @ApiProperty({ example: 1 })
    customerId: number;

    @ApiProperty({ example: 41 })
    productId: number;

    @ApiProperty({ example: 'Producto sustentable' })
    productName: string;

    @ApiProperty({ type: Number, nullable: true, example: 25 })
    variantId: number | null;

    @ApiProperty({ type: String, nullable: true, example: 'M' })
    size: string | null;

    @ApiProperty({ type: String, nullable: true, example: 'Verde' })
    color: string | null;

    @ApiProperty({ enum: StockNotificationStatus })
    status: StockNotificationStatus;

    @ApiProperty({ type: String, format: 'date-time' })
    createdAt: Date;

    @ApiProperty({ type: String, format: 'date-time', nullable: true })
    notifiedAt: Date | null;

    @ApiProperty({ type: String, format: 'date-time', nullable: true })
    cancelledAt: Date | null;
}
