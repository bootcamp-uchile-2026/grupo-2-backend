import { ApiProperty } from '@nestjs/swagger';
import { ProducerSummaryDto } from './producer-summary.dto';
import { PageMetaDto } from './page-meta.dto';

export class ProducerPageDto extends PageMetaDto {

    @ApiProperty({ type: [ProducerSummaryDto] })
    content: ProducerSummaryDto[];
}
