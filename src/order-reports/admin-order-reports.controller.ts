import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiCookieAuth, ApiOperation, ApiOkResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiConflictResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../models/user.entity';
import { OrderReportQueryDto } from '../dto/order-report-query.dto';
import { OrderReportPageDto } from '../dto/order-report-page.dto';
import { AdminOrderReportResponseDto } from '../dto/admin-order-report-response.dto';
import { UpdateOrderReportStatusDto } from '../dto/update-order-report-status.dto';
import { OrderReportsService } from './order-reports.service';

@ApiTags('Order Reports')
@ApiBearerAuth()
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('order-reports')
export class AdminOrderReportsController {

    constructor(private readonly orderReportsService: OrderReportsService) {}

    @Get()
    @ApiOperation({ summary: 'Obtener listado paginado de reportes de problemas.' })
    @ApiOkResponse({ type: OrderReportPageDto })
    @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Parámetros de consulta inválidos.' })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Autenticación requerida.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Acceso exclusivo para administradores.' })
    findAll(@Query() query: OrderReportQueryDto): Promise<OrderReportPageDto> {
        return this.orderReportsService.findAll(query);
    }

    @Get(':reportId')
    @ApiOperation({ summary: 'Obtener el detalle administrativo de un reporte.' })
    @ApiOkResponse({ type: AdminOrderReportResponseDto })
    @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Identificador inválido.' })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Autenticación requerida.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Acceso exclusivo para administradores.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Reporte no encontrado.' })
    findOne(@Param('reportId', ParseIdPipe) reportId: number): Promise<AdminOrderReportResponseDto> {
        return this.orderReportsService.findOne(reportId);
    }

    @Patch(':reportId/status')
    @ApiOperation({ summary: 'Actualizar el estado de un reporte de problema.' })
    @ApiOkResponse({ type: AdminOrderReportResponseDto })
    @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Identificador o datos inválidos.' })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Autenticación requerida.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Acceso exclusivo para administradores.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Reporte no encontrado.' })
    @ApiConflictResponse({ type: ErrorResponseDto, description: 'Transición de estado no permitida.' })
    updateStatus(
        @Param('reportId', ParseIdPipe) reportId: number,
        @Body() dto: UpdateOrderReportStatusDto,
        @CurrentUser() user: { id: number; role: UserRole },
    ): Promise<AdminOrderReportResponseDto> {
        return this.orderReportsService.updateStatus(reportId, user.id, dto);
    }
}
