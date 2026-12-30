import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { ProductReviewDto } from './product-review.dto';

export class ProductReviewPageDto extends PageMetaDto {

    @ApiProperty({ type: [ProductReviewDto] })
    content: ProductReviewDto[];
}
