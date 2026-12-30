import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { AdminOrderSummaryDto } from './admin-order-summary.dto';

export class AdminOrderPageDto extends PageMetaDto {

    @ApiProperty({ type: [AdminOrderSummaryDto] })
    content: AdminOrderSummaryDto[];
}
