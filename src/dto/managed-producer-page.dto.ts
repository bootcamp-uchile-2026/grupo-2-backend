import { ApiProperty } from '@nestjs/swagger';
import { ManagedProducerDto } from './managed-producer.dto';
import { PageMetaDto } from './page-meta.dto';

export class ManagedProducerPageDto extends PageMetaDto {

    @ApiProperty({ type: [ManagedProducerDto] })
    content: ManagedProducerDto[];
}
