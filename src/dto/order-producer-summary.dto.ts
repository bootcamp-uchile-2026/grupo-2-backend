import { ApiProperty } from '@nestjs/swagger';

export class OrderProducerSummaryDto {

    @ApiProperty({ example: 4 })
    id: number;

    @ApiProperty({ example: 'Sabores de la Tierra' })
    businessName: string;
}
