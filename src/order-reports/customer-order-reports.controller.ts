import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { Body, Controller, Get, Param, Post, UseGuards, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiTags, ApiBearerAuth, ApiCookieAuth, ApiOperation, ApiConsumes, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../models/user.entity';
import { OrderReportReason } from '../models/order-report.entity';
import { CreateOrderReportDto } from '../dto/create-order-report.dto';
import { OrderReportResponseDto } from '../dto/order-report-response.dto';
import { OrderReportsService } from './order-reports.service';

@ApiTags('Order Reports')
@ApiBearerAuth()
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CUSTOMER)
@Controller('customers/:customerId/orders/:orderId/reports')
export class CustomerOrderReportsController {

    constructor(private readonly orderReportsService: OrderReportsService) {}

    @Post()
    @ApiOperation({ summary: 'Reportar un problema asociado a un pedido propio.' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            required: ['reason'],
            properties: {
                reason: { type: 'string', enum: Object.values(OrderReportReason) },
                description: { type: 'string', maxLength: 2000 },
                file: { type: 'string', format: 'binary' },
            },
        },
    })
    @ApiCreatedResponse({ type: OrderReportResponseDto })
    @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Datos o fotografía inválidos.' })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Autenticación requerida.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Acceso no autorizado.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Cliente o pedido no encontrado.' })
    @ApiResponse({ status: 413, type: ErrorResponseDto, description: 'La fotografía supera el tamaño permitido.' })
    @UseInterceptors(FileInterceptor('file', {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 2, fieldSize: 16 * 1024 },
    }))
    create(
        @Param('customerId', ParseIdPipe) customerId: number,
        @Param('orderId', ParseIdPipe) orderId: number,
        @Body() dto: CreateOrderReportDto,
        @CurrentUser() user: { id: number; role: UserRole },
        @UploadedFile(new ParseFilePipe({
            fileIsRequired: false,
            validators: [
                new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 + 1 }),
                new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
            ],
        })) archivo?: Express.Multer.File,
    ): Promise<OrderReportResponseDto> {
        return this.orderReportsService.create(customerId, orderId, user.id, dto, archivo);
    }

    @Get()
    @ApiOperation({ summary: 'Consultar reportes asociados a un pedido propio.' })
    @ApiOkResponse({ type: [OrderReportResponseDto] })
    @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Identificador inválido.' })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Autenticación requerida.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Acceso no autorizado.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Cliente o pedido no encontrado.' })
    findAll(
        @Param('customerId', ParseIdPipe) customerId: number,
        @Param('orderId', ParseIdPipe) orderId: number,
        @CurrentUser() user: { id: number; role: UserRole },
    ): Promise<OrderReportResponseDto[]> {
        return this.orderReportsService.findByCustomer(customerId, orderId, user.id);
    }
}
