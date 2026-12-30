import { ApiProperty } from '@nestjs/swagger';

export class AdminProducerStatisticsDto {

    @ApiProperty({ example: 8 })
    totalProducers: number;

    @ApiProperty({ example: 7 })
    activeProducers: number;

    @ApiProperty({ example: 1 })
    inactiveProducers: number;
}
