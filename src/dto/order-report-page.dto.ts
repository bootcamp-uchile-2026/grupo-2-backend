import { ApiProperty } from '@nestjs/swagger';
import { AdminOrderReportResponseDto } from './admin-order-report-response.dto';

export class OrderReportPageDto {

    @ApiProperty({ type: [AdminOrderReportResponseDto] })
    content: AdminOrderReportResponseDto[];

    @ApiProperty()
    page: number;

    @ApiProperty()
    size: number;

    @ApiProperty()
    totalElements: number;

    @ApiProperty()
    totalPages: number;

    @ApiProperty()
    sortBy: string;

    @ApiProperty({ enum: ['ASC', 'DESC'] })
    sortDirection: string;
}
