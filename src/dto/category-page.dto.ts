import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { CategoryDto } from './category.dto';

export class CategoryPageDto extends PageMetaDto {

    @ApiProperty({ type: [CategoryDto] })
    content: CategoryDto[];
}
