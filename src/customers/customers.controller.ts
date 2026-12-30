import { ImageUpload } from '../common/decorators/image-upload.decorator';
import { ImageFilePipe } from '../common/pipes/image-file.pipe';
import { GreenPointMovementQueryDto } from '../dto/green-point-movement-query.dto';
import { CustomerQueryDto } from '../dto/customer-query.dto';
import { GreenPointMovementPageDto } from '../dto/green-point-movement-page.dto';
import { CustomerPageDto } from '../dto/customer-page.dto';
import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards, UploadedFile, HttpCode, HttpStatus } from '@nestjs/common';
import {
    ApiTags, ApiOperation, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiBadRequestResponse, ApiConflictResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiParam, ApiBearerAuth, ApiCookieAuth,
    ApiUnauthorizedResponse, ApiConsumes, ApiResponse, ApiNoContentResponse
} from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { CustomerResponseDto } from '../dto/customer-response.dto';
import { UserRole } from '../models/user.entity';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { CustomerGreenFootprintDto } from '../dto/customer-green-footprint.dto';
import { UpdateUserStatusDto } from '../dto/update-user-status.dto';
import { UploadImageDto } from '../dto/upload-image.dto';

@ApiTags('Customers')
@Controller('customers')
export class CustomersController {

    constructor(private readonly customersService: CustomersService) { }

    @Post()
    @ApiOperation({
        summary: 'Crear cliente',
        description: 'Registra un nuevo cliente en BuenOrigen.',
    })
    @ApiBody({ type: CreateCustomerDto })
    @ApiCreatedResponse({
        description: 'Cliente creado correctamente.',
        type: CustomerResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Los datos del cliente no son válidos.',
    })
    @ApiConflictResponse({ type: ErrorResponseDto,
        description: 'El correo electrónico ya está registrado.',
    })
    create(@Body() dto: CreateCustomerDto): Promise<CustomerResponseDto> {
        return this.customersService.create(dto);
    }


    @ApiBearerAuth()
    @ApiCookieAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @Get()
    @ApiOperation({
        summary: 'Obtener listado paginado de clientes',
    })
    @ApiOkResponse({ type: CustomerPageDto,
        description: 'Listado paginado de clientes.',
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Parámetros de paginación inválidos.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Acceso denegado.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Token inválido o inexistente.',
    })
    findAll(@Query() pagination: CustomerQueryDto): Promise<CustomerPageDto> {
        return this.customersService.findAll(pagination)
    }

    @Get(':customerId/green-footprint')
    @ApiBearerAuth()
    @ApiCookieAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CUSTOMER)
    @ApiOperation({
        summary: 'Consultar el CO2e evitado acumulado del cliente',
    })
    @ApiParam({
        name: 'customerId',
        example: 6,
    })
    @ApiOkResponse({
        type: CustomerGreenFootprintDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Identificador inválido.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Usuario no autenticado.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Acceso no autorizado.',
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente no encontrado.',
    })
    getGreenFootprint(@Param('customerId', ParseIdPipe) customerId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<CustomerGreenFootprintDto> {
        return this.customersService.getGreenFootprint(customerId, user.id);
    }

    @Get(':customerId/green-points/movements')
    @ApiBearerAuth()
    @ApiCookieAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CUSTOMER)
    @ApiOperation({
        summary: 'Consultar los movimientos de puntos verdes del cliente',
    })
    @ApiParam({
        name: 'customerId',
        example: 6,
    })
    @ApiOkResponse({ type: GreenPointMovementPageDto,
        description: 'Listado paginado de movimientos de puntos verdes.',
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Parámetros de consulta inválidos.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Usuario no autenticado.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Acceso no autorizado.',
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente no encontrado.',
    })
    findGreenPointMovements(@Param('customerId', ParseIdPipe) customerId: number, @Query() pagination: GreenPointMovementQueryDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<GreenPointMovementPageDto> {
        return this.customersService.findGreenPointMovements(customerId, pagination, user.id);
    }

    @ApiBearerAuth()
    @ApiCookieAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CUSTOMER, UserRole.ADMIN)
    @Get(':customerId')
    @ApiOperation({
        summary: 'Consultar cliente por ID',
    })
    @ApiParam({
        name: 'customerId',
        type: Number,
        example: 6,
    })
    @ApiOkResponse({
        description: 'Cliente obtenido correctamente.',
        type: CustomerResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Identificador inválido.',
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente no encontrado.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'No tienes permisos para consultar este perfil.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Token inválido o inexistente.',
    })
    async findOne(
        @Param('customerId', ParseIdPipe) id: number,
        @CurrentUser() user: { id: number; role: UserRole },
    ): Promise<CustomerResponseDto> {

        if (user.role === UserRole.CUSTOMER) {
            await this.customersService.validateOwnership(id, user.id);
        }

        return this.customersService.findOne(id);
    }

    @ApiBearerAuth()
    @ApiCookieAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CUSTOMER, UserRole.ADMIN)
    @Patch(':customerId')
    @ApiOperation({
        summary: 'Actualizar cliente por ID',
    })
    @ApiParam({
        name: 'customerId',
        type: Number,
        example: 6,
    })
    @ApiBody({ type: UpdateCustomerDto })
    @ApiOkResponse({
        description: 'Cliente actualizado correctamente.',
        type: CustomerResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Datos de actualización inválidos.',
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente no encontrado.',
    })
    @ApiConflictResponse({ type: ErrorResponseDto,
        description: 'El correo electrónico ya está registrado.',
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'No tienes permisos para actualizar este perfil.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Token inválido o inexistente.',
    })
    async update(
        @Param('customerId', ParseIdPipe) id: number,
        @Body() dto: UpdateCustomerDto,
        @CurrentUser() user: { id: number; role: UserRole },
    ): Promise<CustomerResponseDto> {

        if (user.role === UserRole.CUSTOMER) {
            await this.customersService.validateOwnership(id, user.id);
        }

        return this.customersService.update(id, dto);
    }

    @Patch(':customerId/password')
    @ApiBearerAuth()
    @ApiCookieAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CUSTOMER)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Cambiar contraseña del cliente' })
    @ApiParam({ name: 'customerId', type: Number, example: 1 })
    @ApiBody({ type: ChangePasswordDto })
    @ApiNoContentResponse({ description: 'Contraseña actualizada correctamente. Sesiones revocadas.' })
    @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Datos inválidos o contraseña actual incorrecta.' })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Usuario no autenticado.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Acceso no autorizado.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Cliente no encontrado.' })
    changePassword(@Param('customerId', ParseIdPipe) customerId: number, @Body() dto: ChangePasswordDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<void> {
        return this.customersService.changePassword(customerId, dto, user.id);
    }

    @Post(':customerId/profile/image')
    @ApiBearerAuth()
    @ApiCookieAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CUSTOMER)
    @ApiOperation({
        summary: 'Cargar o reemplazar la foto de perfil del cliente'
    })
    @ApiParam({
        name: 'customerId',
        example: 6
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        type: UploadImageDto
    })
    @ApiCreatedResponse({
        type: CustomerResponseDto
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Archivo o identificador inválido.'
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Usuario no autenticado.'
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Acceso no autorizado.'
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente no encontrado.'
    })
    @ApiResponse({
        status: 413, type: ErrorResponseDto,
        description: 'El archivo supera el tamaño permitido.'
    })
    @ImageUpload()
    uploadProfileImage(@Param('customerId', ParseIdPipe) customerId: number, @UploadedFile(new ImageFilePipe()) archivo: Express.Multer.File, @CurrentUser() user: { id: number; role: UserRole }): Promise<CustomerResponseDto> {

        return this.customersService.uploadProfileImage(customerId, archivo, user.id);
    }

    @Patch(':customerId/status')
    @ApiBearerAuth()
    @ApiCookieAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @ApiOperation({
        summary: 'Activar o desactivar la cuenta de un cliente'
    })
    @ApiParam({
        name: 'customerId',
        type: Number,
        example: 6
    })
    @ApiOkResponse({
        type: CustomerResponseDto
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Datos inválidos.'
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto,
        description: 'Usuario no autenticado.'
    })
    @ApiForbiddenResponse({ type: ErrorResponseDto,
        description: 'Acceso no autorizado.'
    })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente no encontrado.'
    })
    updateStatus(@Param('customerId', ParseIdPipe) id: number, @Body() dto: UpdateUserStatusDto): Promise<CustomerResponseDto> {
        return this.customersService.updateStatus(id, dto);
    }
}
