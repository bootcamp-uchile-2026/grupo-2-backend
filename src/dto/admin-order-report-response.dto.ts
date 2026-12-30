import { ApiProperty } from '@nestjs/swagger';
import { OrderReportResponseDto } from './order-report-response.dto';

export class AdminOrderReportResponseDto extends OrderReportResponseDto {

    @ApiProperty()
    customerId: number;

    @ApiProperty({ type: String, nullable: true })
    adminNotes: string | null;

    @ApiProperty({ type: Number, nullable: true })
    resolvedBy: number | null;
}
