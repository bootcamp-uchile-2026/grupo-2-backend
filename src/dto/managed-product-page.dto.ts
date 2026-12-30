import { ApiProperty } from '@nestjs/swagger';
import { ManagedProductSummaryDto } from './managed-product-summary.dto';

export class ManagedProductPageDto {

    @ApiProperty({ type: [ManagedProductSummaryDto] })
    content: ManagedProductSummaryDto[];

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
