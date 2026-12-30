import { ApiProperty } from '@nestjs/swagger';
import { ManagedProductSummaryDto } from './managed-product-summary.dto';
import { PageMetaDto } from './page-meta.dto';

export class ManagedProductPageDto extends PageMetaDto {

    @ApiProperty({ type: [ManagedProductSummaryDto] })
    content: ManagedProductSummaryDto[];
}
