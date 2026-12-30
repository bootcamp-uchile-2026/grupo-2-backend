import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { OrderReportEntity, OrderReportStatus } from '../models/order-report.entity';
import { OrderEntity } from '../models/order.entity';
import { CustomerEntity } from '../models/customer.entity';
import { FilesService } from '../files/files.service';
import { CreateOrderReportDto } from '../dto/create-order-report.dto';
import { UpdateOrderReportStatusDto } from '../dto/update-order-report-status.dto';
import { OrderReportResponseDto } from '../dto/order-report-response.dto';
import { AdminOrderReportResponseDto } from '../dto/admin-order-report-response.dto';
import { OrderReportQueryDto } from '../dto/order-report-query.dto';
import { OrderReportPageDto } from '../dto/order-report-page.dto';
import { OrderReportMapper } from './order-report.mapper';

@Injectable()
export class OrderReportsService {

    constructor(
        private readonly dataSource: DataSource,
        private readonly filesService: FilesService,
    ) {}

    private async validateOwnedOrder(customerId: number, orderId: number, userId: number, manager: EntityManager): Promise<OrderEntity> {

        const customer = await manager.findOne(CustomerEntity, {
            where: { id: customerId },
        });

        if (!customer) {
            throw new NotFoundException('Cliente no encontrado.');
        }

        if (customer.userId !== userId) {
            throw new ForbiddenException('No tienes permisos para realizar esta operación.');
        }

        const order = await manager.findOne(OrderEntity, {
            where: { id: orderId, customerId },
        });

        if (!order) {
            throw new NotFoundException('Pedido no encontrado.');
        }

        return order;
    }

    async create(customerId: number, orderId: number, userId: number, dto: CreateOrderReportDto, archivo?: Express.Multer.File): Promise<OrderReportResponseDto> {

        let storageKey: string | undefined;

        try {
            return await this.dataSource.transaction(async manager => {

                await this.validateOwnedOrder(customerId, orderId, userId, manager);

                let evidenceFileId: string | null = null;

                if (archivo) {
                    const file = await this.filesService.saveImage(archivo, 'reportes', manager);
                    storageKey = file.storageKey;
                    evidenceFileId = file.id;
                }

                const now = new Date();

                const report = manager.create(OrderReportEntity, {
                    orderId,
                    reason: dto.reason,
                    description: dto.description?.trim() || null,
                    evidenceFileId,
                    status: OrderReportStatus.OPEN,
                    adminNotes: null,
                    resolvedBy: null,
                    createdAt: now,
                    updatedAt: now,
                    resolvedAt: null,
                });

                return OrderReportMapper.toResponseDto(await manager.save(report));
            });

        } catch (error) {
            if (storageKey) {
                await this.filesService.deletePhysicalImage(storageKey);
            }

            throw error;
        }
    }

    async findByCustomer(customerId: number, orderId: number, userId: number): Promise<OrderReportResponseDto[]> {

        const manager = this.dataSource.manager;

        await this.validateOwnedOrder(customerId, orderId, userId, manager);

        const reports = await manager.find(OrderReportEntity, {
            where: { orderId },
            order: { id: 'DESC' },
        });

        return reports.map(report => OrderReportMapper.toResponseDto(report));
    }

    async findAll(query: OrderReportQueryDto): Promise<OrderReportPageDto> {

        const allowedSortFields = ['id', 'createdAt', 'updatedAt', 'status', 'reason'];

        if (!allowedSortFields.includes(query.sortBy)) {
            throw new BadRequestException('Campo de ordenamiento inválido.');
        }

        const qb = this.dataSource.getRepository(OrderReportEntity)
            .createQueryBuilder('report')
            .innerJoinAndSelect('report.order', 'o');

        if (query.status) {
            qb.andWhere('report.status = :status', { status: query.status });
        }

        if (query.reason) {
            qb.andWhere('report.reason = :reason', { reason: query.reason });
        }

        const offset = query.page * query.size;

        if (!Number.isSafeInteger(offset) || offset > 2147483647) {
            throw new BadRequestException('Número de página fuera de rango.');
        }

        qb.orderBy('report.' + query.sortBy, query.sortDirection);

        if (query.sortBy !== 'id') {
            qb.addOrderBy('report.id', query.sortDirection);
        }

        const [reports, totalElements] = await qb
            .skip(offset)
            .take(query.size)
            .getManyAndCount();

        return {
            content: reports.map(report => OrderReportMapper.toAdminResponseDto(report)),
            page: query.page,
            size: query.size,
            totalElements,
            totalPages: Math.ceil(totalElements / query.size),
            sortBy: query.sortBy,
            sortDirection: query.sortDirection,
        };
    }

    async findOne(reportId: number): Promise<AdminOrderReportResponseDto> {

        const report = await this.dataSource.manager.findOne(OrderReportEntity, {
            where: { id: reportId },
            relations: { order: true },
        });

        if (!report) {
            throw new NotFoundException('Reporte no encontrado.');
        }

        return OrderReportMapper.toAdminResponseDto(report);
    }

    async updateStatus(reportId: number, userId: number, dto: UpdateOrderReportStatusDto): Promise<AdminOrderReportResponseDto> {

        return this.dataSource.transaction(async manager => {

            const report = await manager.findOne(OrderReportEntity, {
                where: { id: reportId },
                lock: { mode: 'pessimistic_write' },
            });

            if (!report) {
                throw new NotFoundException('Reporte no encontrado.');
            }

            const validTransition =
                (report.status === OrderReportStatus.OPEN && dto.status === OrderReportStatus.IN_REVIEW) ||
                (report.status === OrderReportStatus.IN_REVIEW && dto.status === OrderReportStatus.RESOLVED);

            if (!validTransition) {
                throw new ConflictException('La transición de estado del reporte no está permitida.');
            }

            report.status = dto.status;
            report.updatedAt = new Date();

            if (dto.adminNotes !== undefined) {
                report.adminNotes = dto.adminNotes.trim() || null;
            }

            if (dto.status === OrderReportStatus.RESOLVED) {
                report.resolvedBy = userId;
                report.resolvedAt = report.updatedAt;
            }

            await manager.save(report);

            const updated = await manager.findOneOrFail(OrderReportEntity, {
                where: { id: reportId },
                relations: { order: true },
            });

            return OrderReportMapper.toAdminResponseDto(updated);
        });
    }
}
