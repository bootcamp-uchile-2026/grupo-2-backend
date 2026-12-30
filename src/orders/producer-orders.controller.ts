import { ProducerOrderPageDto } from '../dto/producer-order-page.dto';
import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import {Controller, Get, Param,Query,UseGuards} from '@nestjs/common';
import { ApiTags,ApiBearerAuth, ApiCookieAuth,ApiOperation, ApiOkResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiForbiddenResponse,ApiParam, ApiNotFoundResponse} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../models/user.entity';
import { OrderQueryDto } from '../dto/order-query.dto';
import { ProducerOrderDetailDto } from '../dto/producer-order-detail.dto';

@ApiTags('Orders')
@ApiBearerAuth()
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.PRODUCER)
@Controller('producers/:producerId/orders')
export class ProducerOrdersController {

    constructor(
        private readonly ordersService: OrdersService) { }

    @Get()
    @ApiOperation({
        summary: 'Obtener pedidos asociados al productor.',
    })
    @ApiParam({
        name: 'producerId',
        type: Number,
        example: 12,
    })
    @ApiOkResponse({ type: ProducerOrderPageDto,
        description: 'Listado paginado de pedidos del productor.',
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
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Productor no encontrado.',
    })
    findAll(@Param('producerId', ParseIdPipe) producerId: number,@Query() query: OrderQueryDto,@CurrentUser() user: { id: number; role: UserRole }): Promise<ProducerOrderPageDto> {
        return this.ordersService.findOrdersByProducer(producerId,query,user.id);
    }

    @Get(':orderId')
    @ApiOperation({
        summary: 'Obtener detalle de un pedido del productor.',
    })
    @ApiParam({
        name: 'producerId',
        type: Number,
        example: 12,
    })
    @ApiParam({
        name: 'orderId',
        type: Number,
        example: 21,
    })
    @ApiOkResponse({
        type: ProducerOrderDetailDto,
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
        description: 'Productor o pedido no encontrado.',
    })
    findOne(@Param('producerId', ParseIdPipe) producerId: number, @Param('orderId', ParseIdPipe) orderId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<ProducerOrderDetailDto> {
        return this.ordersService.findOrderByProducer( producerId,orderId,user.id);
    }
}
