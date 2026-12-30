import { ApiProperty } from '@nestjs/swagger';
import { OrderReportReason, OrderReportStatus } from '../models/order-report.entity';

export class OrderReportResponseDto {

    @ApiProperty()
    id: number;

    @ApiProperty()
    orderId: number;

    @ApiProperty({ example: 'BO-000018' })
    orderNumber: string;

    @ApiProperty({ enum: OrderReportReason })
    reason: OrderReportReason;

    @ApiProperty({ type: String, nullable: true })
    description: string | null;

    @ApiProperty({ type: String, format: 'uuid', nullable: true })
    evidenceFileId: string | null;

    @ApiProperty({ type: String, nullable: true })
    evidenceUrl: string | null;

    @ApiProperty({ enum: OrderReportStatus })
    status: OrderReportStatus;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;

    @ApiProperty({ type: String, format: 'date-time', nullable: true })
    resolvedAt: Date | null;
}
