import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { ReturnResponseDto } from './return-response.dto';

export class ReturnPageDto extends PageMetaDto {

    @ApiProperty({ type: [ReturnResponseDto] })
    content: ReturnResponseDto[];
}
