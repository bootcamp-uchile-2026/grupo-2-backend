import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './page-meta.dto';
import { GreenPointMovementDto } from './green-point-movement.dto';

export class GreenPointMovementPageDto extends PageMetaDto {

    @ApiProperty({ type: [GreenPointMovementDto] })
    content: GreenPointMovementDto[];
}
