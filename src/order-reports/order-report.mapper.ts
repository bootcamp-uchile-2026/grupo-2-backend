import { OrderReportEntity } from '../models/order-report.entity';
import { OrderReportResponseDto } from '../dto/order-report-response.dto';
import { AdminOrderReportResponseDto } from '../dto/admin-order-report-response.dto';

export class OrderReportMapper {

    static toResponseDto(report: OrderReportEntity): OrderReportResponseDto {
        return {
            id: report.id,
            orderId: report.orderId,
            orderNumber: `BO-${String(report.orderId).padStart(6, '0')}`,
            reason: report.reason,
            description: report.description,
            evidenceFileId: report.evidenceFileId,
            evidenceUrl: report.evidenceFileId ? `/files/${report.evidenceFileId}/private` : null,
            status: report.status,
            createdAt: report.createdAt,
            updatedAt: report.updatedAt,
            resolvedAt: report.resolvedAt,
        };
    }

    static toAdminResponseDto(report: OrderReportEntity): AdminOrderReportResponseDto {
        return {
            ...this.toResponseDto(report),
            customerId: report.order.customerId,
            adminNotes: report.adminNotes,
            resolvedBy: report.resolvedBy,
        };
    }
}
