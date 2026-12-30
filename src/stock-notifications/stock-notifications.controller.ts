import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';
import { StockNotificationsService } from './stock-notifications.service';
import { CreateStockNotificationDto } from '../dto/create-stock-notification.dto';
import { StockNotificationQueryDto } from '../dto/stock-notification-query.dto';
import { StockNotificationResponseDto } from '../dto/stock-notification-response.dto';
import { StockNotificationPageDto } from '../dto/stock-notification-page.dto';
import { UserRole } from '../models/user.entity';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';

@ApiTags('Stock Notifications')
@Controller('customers/:customerId/stock-notifications')
@ApiBearerAuth()
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CUSTOMER)
@ApiParam({ name: 'customerId', type: Number, example: 1 })
@ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Identificador o datos invalidos.' })
@ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Usuario no autenticado.' })
@ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Cliente inactivo o acceso no autorizado.' })
export class StockNotificationsController {
  constructor(private readonly stockNotificationsService: StockNotificationsService) {}

  @Post()
  @ApiOperation({ summary: 'Solicitar aviso de reposicion de stock' })
  @ApiBody({ type: CreateStockNotificationDto })
  @ApiCreatedResponse({ type: StockNotificationResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Cliente, producto o variante no encontrado.' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'Stock disponible o solicitud pendiente duplicada.' })
  create(
    @Param('customerId', ParseIdPipe) customerId: number,
    @Body() dto: CreateStockNotificationDto,
    @CurrentUser() user: { id: number; role: UserRole },
  ): Promise<StockNotificationResponseDto> {
    return this.stockNotificationsService.create(customerId, dto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Consultar solicitudes de reposicion propias' })
  @ApiOkResponse({ type: StockNotificationPageDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Cliente no encontrado.' })
  findAll(
    @Param('customerId', ParseIdPipe) customerId: number,
    @Query() query: StockNotificationQueryDto,
    @CurrentUser() user: { id: number; role: UserRole },
  ): Promise<StockNotificationPageDto> {
    return this.stockNotificationsService.findAll(customerId, query, user.id);
  }

  @Delete(':notificationId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancelar solicitud de reposicion pendiente' })
  @ApiParam({ name: 'notificationId', type: Number, example: 1 })
  @ApiNoContentResponse({ description: 'Solicitud cancelada correctamente.' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Solicitud no encontrada.' })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'La solicitud no se encuentra pendiente.' })
  cancel(
    @Param('customerId', ParseIdPipe) customerId: number,
    @Param('notificationId', ParseIdPipe) notificationId: number,
    @CurrentUser() user: { id: number; role: UserRole },
  ): Promise<void> {
    return this.stockNotificationsService.cancel(customerId, notificationId, user.id);
  }
}
