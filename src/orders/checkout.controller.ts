import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiTags, ApiOperation, ApiOkResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiConflictResponse, ApiCreatedResponse } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../models/user.entity';
import { CheckoutPreviewDto } from '../dto/checkout-preview.dto';
import { CheckoutPreviewResponseDto } from '../dto/checkout-preview-response.dto';
import { OrderResponseDto } from 'src/dto/order-response.dto';
import { CreateOrderDto } from 'src/dto/create-order.dto';

@ApiTags('Orders')
@ApiBearerAuth()
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CUSTOMER)
@Controller('customers/:customerId/checkout')
export class CheckoutController {
    constructor(
        private readonly ordersService: OrdersService) { }

    @Get('preview')
    @ApiOperation({
        summary: 'Obtener el resumen previo de una compra.',
    })
    @ApiOkResponse({
        description: 'Resumen de compra calculado correctamente.',
        type: CheckoutPreviewResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Parámetros o cantidad de puntos verdes inválidos.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Autenticación requerida.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'El usuario no tiene permisos para realizar esta operación.',
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente, carrito o dirección no encontrados.',
    })
    @ApiConflictResponse({ type: ErrorResponseDto,
        description: 'Carrito vacío, productos no disponibles, stock o puntos verdes insuficientes.',
    })
    async preview(@Param('customerId', ParseIdPipe) customerId: number, @Query() dto: CheckoutPreviewDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<CheckoutPreviewResponseDto> {
        return this.ordersService.preview(customerId, dto, user.id);
    }

    @Post()
    @ApiOperation({
        summary: 'Confirmar una compra.',
    })
    @ApiCreatedResponse({
        description: 'Pedido confirmado exitosamente.',
        type: OrderResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Datos de compra inválidos.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Usuario no autenticado.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Usuario no autorizado.',
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente, carrito o dirección no encontrados.',
    })
    @ApiConflictResponse({ type: ErrorResponseDto,
        description: 'Carrito vacío, stock insuficiente, saldo insuficiente o total de compra modificado.',
    })
    async confirm(@Param('customerId', ParseIdPipe) customerId: number, @Body() dto: CreateOrderDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<OrderResponseDto> {
        return this.ordersService.confirm(customerId, dto, user.id);
    }
}