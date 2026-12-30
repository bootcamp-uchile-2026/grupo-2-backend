import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { ManagedArticleDto } from './managed-article.dto';

export class ManagedArticlePageDto extends PageMetaDto {

    @ApiProperty({ type: [ManagedArticleDto] })
    content: ManagedArticleDto[];
}
