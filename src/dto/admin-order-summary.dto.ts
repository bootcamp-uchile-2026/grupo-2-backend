import { ApiProperty } from '@nestjs/swagger';
import { OrderSummaryDto } from './order-summary.dto';
import { OrderProducerSummaryDto } from './order-producer-summary.dto';

export class AdminOrderSummaryDto extends OrderSummaryDto {

    @ApiProperty({ example: 'María González' })
    customerName: string;

    @ApiProperty({ type: [OrderProducerSummaryDto] })
    producers: OrderProducerSummaryDto[];
}
