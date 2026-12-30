import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { OrderSummaryDto } from './order-summary.dto';

export class OrderPageDto extends PageMetaDto {

    @ApiProperty({ type: [OrderSummaryDto] })
    content: OrderSummaryDto[];
}
