import { AdminOrderPageDto } from '../dto/admin-order-page.dto';
import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { Body, Controller, Get, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiCookieAuth, ApiOperation, ApiOkResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiConflictResponse, ApiParam } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../models/user.entity';
import { AdminOrderQueryDto } from '../dto/admin-order-query.dto';
import { AdminOrderResponseDto } from '../dto/admin-order-response.dto';
import { UpdateOrderStatusDto } from '../dto/update-order-status.dto';
import { StatisticsQueryDto } from '../dto/statistics-query.dto';
import { OrderStatisticsDto } from '../dto/order-statistics.dto';

@ApiTags('Orders')
@ApiBearerAuth()
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('orders')
export class AdminOrdersController {

    constructor(
        private readonly ordersService: OrdersService) { }

    @Get()
    @ApiOperation({
        summary: 'Obtener listado general de pedidos.',
    })
    @ApiOkResponse({ type: AdminOrderPageDto,
        description: 'Listado paginado de pedidos.',
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Parámetros de consulta inválidos.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Autenticación requerida.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Usuario no autorizado.',
    })
    findAll(@Query() query: AdminOrderQueryDto): Promise<AdminOrderPageDto> {
        return this.ordersService.findAllOrders(query);
    }

    @Get('statistics')
    @ApiOperation({
        summary: 'Consultar las estadísticas generales de pedidos',
    })
    @ApiOkResponse({
        type: OrderStatisticsDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Periodo de consulta inválido.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Usuario no autenticado.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Acceso exclusivo para administradores.',
    })
    getStatistics(@Query() query: StatisticsQueryDto): Promise<OrderStatisticsDto> {
        return this.ordersService.getStatistics(query);
    }

    @Get(':orderId')
    @ApiOperation({
        summary: 'Obtener detalle completo de un pedido.',
    })
    @ApiParam({
        name: 'orderId',
        type: Number,
        example: 21,
    })
    @ApiOkResponse({
        type: AdminOrderResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Identificador inválido.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Autenticación requerida.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Usuario no autorizado.',
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Pedido no encontrado.',
    })
    findOne(@Param('orderId', ParseIdPipe) orderId: number): Promise<AdminOrderResponseDto> {
        return this.ordersService.findOrderByAdmin(orderId);
    }

    @Patch(':orderId/status')
    @ApiOperation({
        summary: 'Actualizar estado de un pedido.',
        description:
            'Actualiza el estado del pedido según las transiciones permitidas.',
    })
    @ApiParam({
        name: 'orderId',
        type: Number,
        example: 21,
    })
    @ApiOkResponse({
        type: AdminOrderResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Identificador o estado inválido.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Autenticación requerida.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Usuario no autorizado.',
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Pedido no encontrado.',
    })
    @ApiConflictResponse({ type: ErrorResponseDto,
        description: 'Transición de estado no permitida.',
    })
    updateStatus(@Param('orderId', ParseIdPipe) orderId: number, @Body() dto: UpdateOrderStatusDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<AdminOrderResponseDto> {
        return this.ordersService.updateOrderStatus(orderId, dto, user.id);
    }
}