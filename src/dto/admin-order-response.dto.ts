import { ApiProperty, OmitType } from '@nestjs/swagger';
import { OrderResponseDto } from './order-response.dto';
import { AdminOrderStatusHistoryDto } from './admin-order-status-history.dto';

export class AdminOrderResponseDto extends OmitType(OrderResponseDto, ['statusHistory'] as const) {

    @ApiProperty({ example: 'Maria Gonzalez' })
    customerName: string;

    @ApiProperty({ type: [AdminOrderStatusHistoryDto] })
    statusHistory: AdminOrderStatusHistoryDto[];
}
