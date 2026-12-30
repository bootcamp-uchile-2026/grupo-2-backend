import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { ArticleSummaryDto } from './article-summary.dto';

export class ArticlePageDto extends PageMetaDto {

    @ApiProperty({ type: [ArticleSummaryDto] })
    content: ArticleSummaryDto[];
}
