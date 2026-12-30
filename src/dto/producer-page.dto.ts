import { ApiProperty } from '@nestjs/swagger';
import { ProducerSummaryDto } from './producer-summary.dto';

export class ProducerPageDto {

    @ApiProperty({ type: [ProducerSummaryDto] })
    content: ProducerSummaryDto[];

    @ApiProperty({ example: 0 })
    page: number;

    @ApiProperty({ example: 20 })
    size: number;

    @ApiProperty({ example: 8 })
    totalElements: number;

    @ApiProperty({ example: 1 })
    totalPages: number;

    @ApiProperty({ example: 'id' })
    sortBy: string;

    @ApiProperty({ example: 'ASC', enum: ['ASC', 'DESC'] })
    sortDirection: string;
}
