import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { Body, Controller, Delete, Get, Param, Post, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiCookieAuth, ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse, ApiNoContentResponse } from '@nestjs/swagger';
import { FavoritesService } from './favorites.service';
import { AddFavoriteDto } from '../dto/add-favorite.dto';
import { FavoriteProductDto } from '../dto/favorite-product.dto';
import { UserRole } from '../models/user.entity';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Favorites')
@Controller('customers/:customerId/favorites')
@ApiBearerAuth()
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.CUSTOMER)
export class FavoritesController {

  constructor(private readonly favoritesService: FavoritesService) { }

  @Get()
  @ApiParam({
    name: 'customerId',
    type: Number,
    example: 6,
    description: 'Identificador del cliente.',
  })
  @ApiOperation({ summary: 'Obtener favoritos de un cliente' })
  @ApiOkResponse({
    description: 'Lista de productos favoritos.',
    type: FavoriteProductDto,
    isArray: true,
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificador inválido.',
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Token inválido o inexistente.',
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Cliente inactivo o acceso denegado.',
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Cliente no encontrado.',
  })
  findAll(@Param('customerId', ParseIdPipe) customerId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<FavoriteProductDto[]> {
    return this.favoritesService.findAll(customerId, user.id);
  }

  @Post()
  @ApiParam({
    name: 'customerId',
    type: Number,
    example: 6,
    description: 'Identificador del cliente.',
  })
  @ApiOperation({ summary: 'Agregar un producto a favoritos' })
  @ApiBody({ type: AddFavoriteDto })
  @ApiCreatedResponse({
    description: 'Producto agregado correctamente.',
    type: FavoriteProductDto,
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificador o datos inválidos.',
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Token inválido o inexistente.',
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Cliente inactivo o acceso denegado.',
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Cliente o producto no encontrado.',
  })
  @ApiConflictResponse({ type: ErrorResponseDto,
    description: 'El producto ya está en favoritos.',
  })
  add(@Param('customerId', ParseIdPipe) customerId: number,@Body() dto: AddFavoriteDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<FavoriteProductDto> {
    return this.favoritesService.add(
      customerId,
      dto.productId,
      user.id,
    );
  }

  @Delete(':productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({
    name: 'customerId',
    type: Number,
    example: 6,
    description: 'Identificador del cliente.',
  })
  @ApiParam({
    name: 'productId',
    type: Number,
    example: 65,
    description: 'Identificador del producto.',
  })
  @ApiOperation({ summary: 'Eliminar un producto de favoritos' })
  @ApiNoContentResponse({
    description: 'Favorito eliminado correctamente.',
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificador inválido.',
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Token inválido o inexistente.',
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Cliente inactivo o acceso denegado.',
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Cliente o favorito no encontrado.',
  })
  remove(@Param('customerId', ParseIdPipe) customerId: number,@Param('productId', ParseIdPipe) productId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<void> {
    return this.favoritesService.remove(
      customerId,
      productId,
      user.id,
    );
  }
}