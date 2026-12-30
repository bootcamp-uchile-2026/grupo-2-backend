import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { CustomerReviewDto } from './customer-review.dto';

export class CustomerReviewPageDto extends PageMetaDto {

    @ApiProperty({ type: [CustomerReviewDto] })
    content: CustomerReviewDto[];
}
