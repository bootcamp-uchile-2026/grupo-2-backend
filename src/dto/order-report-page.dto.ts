import { ApiProperty } from '@nestjs/swagger';
import { AdminOrderReportResponseDto } from './admin-order-report-response.dto';
import { PageMetaDto } from './page-meta.dto';

export class OrderReportPageDto extends PageMetaDto {

    @ApiProperty({ type: [AdminOrderReportResponseDto] })
    content: AdminOrderReportResponseDto[];
}
