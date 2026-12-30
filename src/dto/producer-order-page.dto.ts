import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { ProducerOrderSummaryDto } from './producer-order-summary.dto';

export class ProducerOrderPageDto extends PageMetaDto {

    @ApiProperty({ type: [ProducerOrderSummaryDto] })
    content: ProducerOrderSummaryDto[];
}
