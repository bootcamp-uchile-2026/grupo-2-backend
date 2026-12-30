import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiCookieAuth, ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse, ApiNoContentResponse } from '@nestjs/swagger';
import { CartsService } from './carts.service';
import { AddCartItemDto } from '../dto/add-cart-item.dto';
import { UpdateCartItemDto } from '../dto/update-cart-item.dto';
import { CartResponseDto } from '../dto/cart-response.dto';
import { UserRole } from '../models/user.entity';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';

@ApiTags('Carts')
@Controller('customers/:customerId/cart')
@ApiBearerAuth()
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CUSTOMER)
export class CartsController {

    constructor(private readonly cartsService: CartsService) { }

    @Get()
    @ApiParam({
        name: 'customerId',
        type: Number,
        example: 6,
        description: 'Identificador del cliente.',
    })
    @ApiOperation({ summary: 'Consultar el carrito de compras' })
    @ApiOkResponse({
        description: 'Carrito del cliente.',
        type: CartResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Identificador inválido.' })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Token inválido o inexistente.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Cliente inactivo o acceso denegado.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente o carrito no encontrado.',
    })
    findOne(@Param('customerId', ParseIdPipe) customerId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<CartResponseDto> {

        return this.cartsService.findOne(customerId, user.id);
    }

    @Post('items')
    @ApiParam({
        name: 'customerId',
        type: Number,
        example: 6,
        description: 'Identificador del cliente.',
    })
    @ApiOperation({ summary: 'Agregar un producto al carrito' })
    @ApiBody({ type: AddCartItemDto })
    @ApiCreatedResponse({
        description: 'Producto agregado correctamente.',
        type: CartResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Identificador o datos inválidos.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Token inválido o inexistente.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Cliente inactivo o acceso denegado.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente, carrito o producto no encontrado.',
    })
    @ApiConflictResponse({ type: ErrorResponseDto, description: 'Stock insuficiente.' })
    add(@Param('customerId', ParseIdPipe) customerId: number, @Body() dto: AddCartItemDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<CartResponseDto> {
        return this.cartsService.add(customerId, dto, user.id);
    }

    @Patch('items/:itemId')
    @ApiParam({
        name: 'customerId',
        type: Number,
        example: 6,
        description: 'Identificador del cliente.',
    })
    @ApiParam({
        name: 'itemId',
        type: Number,
        example: 65,
        description: 'Identificador del ítem del carrito.',
    })
    @ApiOperation({ summary: 'Modificar la cantidad o variante de un ítem del carrito' })
    @ApiBody({ type: UpdateCartItemDto })
    @ApiOkResponse({
        description: 'Cantidad actualizada correctamente.',
        type: CartResponseDto,
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto,
        description: 'Identificador o datos inválidos.',
    })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Token inválido o inexistente.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Cliente inactivo o acceso denegado.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente, carrito o producto no encontrado.',
    })
    @ApiConflictResponse({ type: ErrorResponseDto, description: 'Stock insuficiente.' })
    update(@Param('customerId', ParseIdPipe) customerId: number, @Param('itemId', ParseIdPipe) itemId: number, @Body() dto: UpdateCartItemDto,@CurrentUser() user: { id: number; role: UserRole },
    ): Promise<CartResponseDto> {

        return this.cartsService.update(customerId, itemId, dto, user.id);
    }

    @Delete('items/:itemId')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiParam({
        name: 'customerId',
        type: Number,
        example: 6,
        description: 'Identificador del cliente.',
    })
    @ApiParam({
        name: 'itemId',
        type: Number,
        example: 65,
        description: 'Identificador del ítem del carrito.',
    })
    @ApiOperation({ summary: 'Eliminar un ítem del carrito' })
    @ApiNoContentResponse({
        description: 'Producto eliminado correctamente.',
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Identificador inválido.' })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Token inválido o inexistente.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Cliente inactivo o acceso denegado.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente, carrito o producto no encontrado.',
    })
    remove(@Param('customerId', ParseIdPipe) customerId: number, @Param('itemId', ParseIdPipe) itemId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<void> {

        return this.cartsService.remove(customerId, itemId, user.id);
    }

    @Delete('items')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiParam({
        name: 'customerId',
        type: Number,
        example: 6,
        description: 'Identificador del cliente.',
    })
    @ApiOperation({ summary: 'Vaciar el carrito de compras' })
    @ApiNoContentResponse({
        description: 'Carrito vaciado correctamente.',
    })
    @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Identificador inválido.' })
    @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Token inválido o inexistente.' })
    @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Cliente inactivo o acceso denegado.' })
    @ApiNotFoundResponse({ type: ErrorResponseDto,
        description: 'Cliente o carrito no encontrado.',
    })
    clear(@Param('customerId', ParseIdPipe) customerId: number,@CurrentUser() user: { id: number; role: UserRole }): Promise<void> {
        return this.cartsService.clear(customerId, user.id);
    }
}