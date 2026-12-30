import { ApiProperty } from '@nestjs/swagger';
import { ProductSummaryDto } from './product-summary.dto';
import { PageMetaDto } from './page-meta.dto';

export class ProductPageDto extends PageMetaDto {

    @ApiProperty({ type: [ProductSummaryDto] })
    content: ProductSummaryDto[];
}
