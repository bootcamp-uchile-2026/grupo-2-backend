import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { CustomerResponseDto } from './customer-response.dto';

export class CustomerPageDto extends PageMetaDto {

    @ApiProperty({ type: [CustomerResponseDto] })
    content: CustomerResponseDto[];
}
