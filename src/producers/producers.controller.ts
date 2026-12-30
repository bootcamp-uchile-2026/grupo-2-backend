import { ManagedProducerDto } from '../dto/managed-producer.dto';
import { ManagedProducerQueryDto } from '../dto/managed-producer-query.dto';
import { UpdateManagedProducerDto } from '../dto/update-managed-producer.dto';
import { AdminProducerStatisticsDto } from '../dto/admin-producer-statistics.dto';
import { ProducerPageDto } from '../dto/producer-page.dto';
import { ManagedProducerPageDto } from '../dto/managed-producer-page.dto';
import { ProductPageDto } from '../dto/product-page.dto';
import { SustainabilityAttributeDto } from '../dto/product-green-footprint.dto';
import { ProducerQueryDto } from '../dto/producer-query.dto';
import { ProducerProductsQueryDto } from '../dto/producer-products-query.dto';
import { ErrorResponseDto } from '../dto/error-response.dto';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { ManagedProductPageDto } from '../dto/managed-product-page.dto';
import { ManagedProductQueryDto } from '../dto/managed-product-query.dto';
import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, Delete, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiBadRequestResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiBearerAuth, ApiCookieAuth, ApiUnauthorizedResponse, ApiForbiddenResponse, ApiCreatedResponse, ApiConflictResponse, ApiConsumes, ApiBody, ApiResponse, ApiNoContentResponse } from '@nestjs/swagger';
import { ProducersService } from './producers.service';
import { ProducerDetailDto } from '../dto/producer-detail.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../models/user.entity';
import { ProducerStatisticsDto } from '../dto/producer-statistics.dto';
import { StatisticsQueryDto } from '../dto/statistics-query.dto';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ManagedProductDto } from '../dto/managed-product.dto';
import { CategoryExistsPipe } from '../common/pipes/category-exists.pipe';
import { CreateProducerDto } from '../dto/create-producer.dto';
import { UpdateProducerDto } from '../dto/update-producer.dto';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { ProducerProfileDto } from '../dto/producer-profile.dto';
import { UpdateUserStatusDto } from '../dto/update-user-status.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UploadImageDto } from '../dto/upload-image.dto';
import { ProductImageDto } from '../dto/product-image.dto';

@ApiTags('Producers')
@Controller('producers')
export class ProducersController {

  constructor(
    private readonly producersService: ProducersService) { }

  @Post()
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Registrar un nuevo emprendedor'
  })
  @ApiCreatedResponse({
    type: ProducerProfileDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Datos del emprendedor inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiConflictResponse({ type: ErrorResponseDto,
    description: 'El correo electrónico ya está registrado.'
  })
  create(@Body() dto: CreateProducerDto): Promise<ProducerProfileDto> {
    return this.producersService.create(dto);
  }

  @Post(':producerId/products')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Crear un producto del productor'
  })
  @ApiParam({
    name: 'producerId', type: Number, example: 12
  })
  @ApiCreatedResponse({
    type: ManagedProductDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Datos del producto inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor o categoría no encontrada.'
  })
  @ApiConflictResponse({ type: ErrorResponseDto,
    description: 'Atributos especializados o de sustentabilidad inválidos.'
  })
  createProduct(@Param('producerId', ParseIdPipe) producerId: number, @Body(CategoryExistsPipe) dto: CreateProductDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<ManagedProductDto> {
    return this.producersService.createProduct(producerId, dto, user.id);
  }

  @Post(':producerId/products/:productId/images')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Subir una imagen de un producto propio'
  })
  @ApiParam({
    name: 'producerId',
    type: Number,
    example: 12
  })
  @ApiParam({
    name: 'productId',
    type: Number,
    example: 65
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    type: UploadImageDto
  })
  @ApiCreatedResponse({
    type: ProductImageDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Archivo o identificadores inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor o producto no encontrado.'
  })
  @ApiResponse({
    status: 413, type: ErrorResponseDto,
    description: 'El archivo supera el tamaño permitido.'
  })
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  }))
  addProductImage(@Param('producerId', ParseIdPipe) producerId: number, @Param('productId', ParseIdPipe) productId: number, @UploadedFile(new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 + 1 }),
      new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
    ],
  })) archivo: Express.Multer.File, @CurrentUser() user: { id: number; role: UserRole }): Promise<ProductImageDto> {
    return this.producersService.addProductImage(producerId, productId, archivo, user.id);
  }

  @Patch(':producerId/products/:productId/images/:imageId/primary')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Establecer imagen principal de un producto'
  })
  @ApiParam({
    name: 'producerId', example: 12
  })
  @ApiParam({
    name: 'productId', example: 65
  })
  @ApiParam({
    name: 'imageId', example: 2
  })
  @ApiOkResponse({
    type: ProductImageDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificadores inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor, producto o imagen no encontrada.'
  })
  setPrimaryProductImage(@Param('producerId', ParseIdPipe) producerId: number, @Param('productId', ParseIdPipe) productId: number, @Param('imageId', ParseIdPipe) imageId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<ProductImageDto> {

    return this.producersService.setPrimaryProductImage(producerId, productId, imageId, user.id);
  }

  @Delete(':producerId/products/:productId/images/:imageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Eliminar una imagen de un producto'
  })
  @ApiParam({
    name: 'producerId', example: 12
  })
  @ApiParam({
    name: 'productId', example: 65
  })
  @ApiParam({
    name: 'imageId', example: 1
  })
  @ApiNoContentResponse({
    description: 'Imagen eliminada correctamente.'
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificadores inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor, producto o imagen no encontrada.'
  })
  deleteProductImage(@Param('producerId', ParseIdPipe) producerId: number, @Param('productId', ParseIdPipe) productId: number, @Param('imageId', ParseIdPipe) imageId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<void> {

    return this.producersService.deleteProductImage(producerId, productId, imageId, user.id);
  }

  @Post(':producerId/profile/image')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({ summary: 'Cargar o reemplazar foto de perfil del emprendedor' })
  @ApiParam({ name: 'producerId', example: 12 })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    type: UploadImageDto
  })
  @ApiCreatedResponse({
    type: ProducerProfileDto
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
    description: 'Emprendedor no encontrado.'
  })
  @ApiResponse({
    status: 413, type: ErrorResponseDto,
    description: 'El archivo supera el tamaño permitido.'
  })
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  }))
  uploadProfileImage(@Param('producerId', ParseIdPipe) producerId: number, @UploadedFile(new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 + 1 }),
      new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
    ],
  })) archivo: Express.Multer.File, @CurrentUser() user: { id: number; role: UserRole }): Promise<ProducerProfileDto> {

    return this.producersService.uploadImage(producerId, archivo, user.id, 'perfiles');
  }

  @Post(':producerId/logo')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Cargar o reemplazar logo del emprendedor'
  })
  @ApiParam({
    name: 'producerId', example: 12
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    type: UploadImageDto
  })
  @ApiCreatedResponse({
    type: ProducerProfileDto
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
    description: 'Emprendedor no encontrado.'
  })
  @ApiResponse({
    status: 413, type: ErrorResponseDto,
    description: 'El archivo supera el tamaño permitido.'
  })
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  }))
  uploadLogo(@Param('producerId', ParseIdPipe) producerId: number, @UploadedFile(new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 + 1 }),
      new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
    ],
  })) archivo: Express.Multer.File, @CurrentUser() user: { id: number; role: UserRole }): Promise<ProducerProfileDto> {

    return this.producersService.uploadImage(producerId, archivo, user.id, 'logos');
  }

  @Post(':producerId/banner')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({ summary: 'Cargar o reemplazar banner del emprendedor' })
  @ApiParam({ name: 'producerId', example: 12 })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    type: UploadImageDto
  })
  @ApiCreatedResponse({
    type: ProducerProfileDto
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
    description: 'Emprendedor no encontrado.'
  })
  @ApiResponse({
    status: 413, type: ErrorResponseDto,
    description: 'El archivo supera el tamaño permitido.'
  })
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  }))
  uploadBanner(@Param('producerId', ParseIdPipe) producerId: number, @UploadedFile(new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 + 1 }),
      new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
    ],
  })) archivo: Express.Multer.File, @CurrentUser() user: { id: number; role: UserRole }): Promise<ProducerProfileDto> {

    return this.producersService.uploadImage(producerId, archivo, user.id, 'banners');
  }

  @Get()
  @ApiOperation({
    summary: 'Obtener productores activos paginados',
  })
  @ApiOkResponse({
    description: 'Listado paginado de productores',
    type: ProducerPageDto,
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Parámetros de paginación inválidos',
  })
  findAll(@Query() pagination: ProducerQueryDto): Promise<ProducerPageDto> {
    return this.producersService.findAll(pagination);
  }

  @Get('manage')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Consultar emprendedores activos e inactivos'
  })
  @ApiOkResponse({
    description: 'Listado paginado de emprendedores.',
    type: ManagedProducerPageDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Parámetros de paginación inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  findManagedProducers(@Query() pagination: ManagedProducerQueryDto): Promise<ManagedProducerPageDto> {
    return this.producersService.findManagedProducers(pagination);
  }

  @Get('sustainability-attributes')
  @ApiOperation({ summary: 'Obtener atributos de sustentabilidad de emprendimientos' })
  @ApiOkResponse({ type: SustainabilityAttributeDto, isArray: true })
  findAvailableSustainabilityAttributes(): Promise<SustainabilityAttributeDto[]> {
    return this.producersService.findAvailableSustainabilityAttributes();
  }

  @Get('manage/statistics')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Consultar estadísticas administrativas de productores' })
  @ApiOkResponse({ type: AdminProducerStatisticsDto })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  getAdminStatistics(): Promise<AdminProducerStatisticsDto> {
    return this.producersService.getAdminStatistics();
  }


  @Get(':producerId')
  @ApiOperation({
    summary: 'Obtener perfil público de un productor',
  })
  @ApiParam({
    name: 'producerId',
    type: Number,
    example: 9,
  })
  @ApiOkResponse({
    type: ProducerDetailDto,
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificador inválido',
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor no encontrado',
  })
  findOne(@Param('producerId', ParseIdPipe) producerId: number): Promise<ProducerDetailDto> {
    return this.producersService.findOne(producerId);
  }

  @Get(':producerId/manage')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Consultar información administrativa de un emprendedor'
  })
  @ApiParam({
    name: 'producerId',
    type: Number,
    example: 12
  })
  @ApiOkResponse({
    type: ManagedProducerDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificador inválido.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Emprendedor no encontrado.'
  })
  findManagedProducer(@Param('producerId', ParseIdPipe) producerId: number): Promise<ManagedProducerDto> {
    return this.producersService.findAdministrativeDetail(producerId);
  }

  @Get(':producerId/products')
  @ApiOperation({
    summary: 'Obtener productos de un productor',
  })
  @ApiParam({
    name: 'producerId',
    type: Number,
    example: 9,
  })
  @ApiOkResponse({
    description: 'Listado paginado de productos',
    type: ProductPageDto,
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Parámetros inválidos',
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor no encontrado',
  })
  findProductsByProducer(@Param('producerId', ParseIdPipe) producerId: number,
    @Query() pagination: ProducerProductsQueryDto): Promise<ProductPageDto> {
    return this.producersService.findProductsByProducer(producerId, pagination);
  }

  @Get(':producerId/products/manage')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Consultar los productos propios por estado de publicación'
  })
  @ApiParam({
    name: 'producerId',
    type: Number, example: 12
  })
  @ApiOkResponse({
    description: 'Listado paginado de productos del productor.',
    type: ManagedProductPageDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Parámetros inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor no encontrado.'
  })
  findManagedProducts(@Param('producerId', ParseIdPipe) producerId: number, @Query() pagination: ManagedProductQueryDto, @CurrentUser() user: { id: number; role: UserRole }) {
    return this.producersService.findManagedProducts(producerId, pagination, user.id);
  }

  @Get(':producerId/products/:productId')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Consultar un producto para su administración'
  })
  @ApiParam({
    name: 'producerId', type: Number, example: 12
  })
  @ApiParam({
    name: 'productId', type: Number, example: 65
  })
  @ApiOkResponse({
    type: ManagedProductDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificadores inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor o producto no encontrado.'
  })
  findManagedProduct(@Param('producerId', ParseIdPipe) producerId: number, @Param('productId', ParseIdPipe) productId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<ManagedProductDto> {
    return this.producersService.findManagedProduct(producerId, productId, user.id);
  }

  @Get(':producerId/profile')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Consultar perfil propio del emprendedor'
  })
  @ApiParam({
    name: 'producerId',
    type: Number,
    example: 12
  })
  @ApiOkResponse({
    type: ProducerProfileDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificador inválido.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Emprendedor no encontrado.'
  })
  findProfile(@Param('producerId', ParseIdPipe) producerId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<ProducerProfileDto> {
    return this.producersService.findProfile(producerId, user.id);
  }

  @Get(':producerId/statistics')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Consultar los indicadores comerciales del productor',
  })
  @ApiParam({
    name: 'producerId',
    example: 12,
  })
  @ApiOkResponse({
    type: ProducerStatisticsDto,
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Identificador o periodo inválido.',
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.',
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.',
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor no encontrado.',
  })
  getStatistics(@Param('producerId', ParseIdPipe) producerId: number, @Query() query: StatisticsQueryDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<ProducerStatisticsDto> {
    return this.producersService.getStatistics(producerId, query, user.id);
  }

  @Patch(':producerId/profile')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Actualizar perfil personal y comercial del emprendedor'
  })
  @ApiParam({
    name: 'producerId',
    type: Number,
    example: 12
  })
  @ApiOkResponse({
    type: ProducerProfileDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Datos de actualización inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Emprendedor no encontrado.'
  })
  @ApiConflictResponse({ type: ErrorResponseDto,
    description: 'El correo electrónico ya está registrado.'
  })
  updateProfile(@Param('producerId', ParseIdPipe) producerId: number, @Body() dto: UpdateProducerDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<ProducerProfileDto> {
    return this.producersService.updateProfile(producerId, dto, user.id);
  }

  @Patch(':producerId/password')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cambiar contraseña del productor' })
  @ApiParam({ name: 'producerId', type: Number, example: 4 })
  @ApiBody({ type: ChangePasswordDto })
  @ApiNoContentResponse({ description: 'Contraseña actualizada correctamente. Sesiones revocadas.' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Datos inválidos o contraseña actual incorrecta.' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Usuario no autenticado.' })
  @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Acceso no autorizado.' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Productor no encontrado.' })
  changePassword(@Param('producerId', ParseIdPipe) producerId: number, @Body() dto: ChangePasswordDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<void> {
    return this.producersService.changePassword(producerId, dto, user.id);
  }

  @Patch(':producerId/manage')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar información administrativa del productor' })
  @ApiParam({ name: 'producerId', type: Number, example: 5 })
  @ApiOkResponse({ type: ManagedProducerDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({ type: ErrorResponseDto })
  updateManagedProducer(@Param('producerId', ParseIdPipe) producerId: number, @Body() dto: UpdateManagedProducerDto): Promise<ManagedProducerDto> {
    return this.producersService.updateManagedProducer(producerId, dto);
  }

  @Patch(':producerId/status')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Activar o desactivar la cuenta de un emprendedor'
  })
  @ApiParam({
    name: 'producerId',
    type: Number,
    example: 12
  })
  @ApiOkResponse({
    type: ProducerProfileDto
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
    description: 'Emprendedor no encontrado.'
  })
  updateStatus(@Param('producerId', ParseIdPipe) producerId: number, @Body() dto: UpdateUserStatusDto): Promise<ProducerProfileDto> {
    return this.producersService.updateStatus(producerId, dto);
  }

  @Delete(':producerId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar lógicamente un productor' })
  @ApiParam({ name: 'producerId', type: Number, example: 5 })
  @ApiNoContentResponse({ description: 'Productor eliminado correctamente.' })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({ type: ErrorResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'El productor tiene pedidos pendientes.' })
  removeProducer(@Param('producerId', ParseIdPipe) producerId: number): Promise<void> {
    return this.producersService.removeProducer(producerId);
  }

  @Delete(':producerId/products/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({ summary: 'Eliminar lógicamente un producto propio' })
  @ApiParam({ name: 'producerId', type: Number, example: 12 })
  @ApiParam({ name: 'productId', type: Number, example: 65 })
  @ApiNoContentResponse({ description: 'Producto eliminado correctamente.' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Identificadores inválidos.' })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto, description: 'Usuario no autenticado.' })
  @ApiForbiddenResponse({ type: ErrorResponseDto, description: 'Acceso no autorizado.' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Productor o producto no encontrado.' })
  removeProduct(@Param('producerId', ParseIdPipe) producerId: number, @Param('productId', ParseIdPipe) productId: number, @CurrentUser() user: { id: number; role: UserRole }): Promise<void> {
    return this.producersService.removeProduct(producerId, productId, user.id);
  }

  @Patch(':producerId/products/:productId')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PRODUCER)
  @ApiOperation({
    summary: 'Actualizar un producto, su stock, oferta o estado de publicación'
  })
  @ApiParam({
    name: 'producerId', type: Number, example: 12
  })
  @ApiParam({
    name: 'productId', type: Number, example: 65
  })
  @ApiOkResponse({
    type: ManagedProductDto
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto,
    description: 'Datos de actualización inválidos.'
  })
  @ApiUnauthorizedResponse({ type: ErrorResponseDto,
    description: 'Usuario no autenticado.'
  })
  @ApiForbiddenResponse({ type: ErrorResponseDto,
    description: 'Acceso no autorizado.'
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto,
    description: 'Productor o producto no encontrado.'
  })
  @ApiConflictResponse({ type: ErrorResponseDto,
    description: 'La actualización no cumple las reglas de negocio.'
  })
  updateProduct(@Param('producerId', ParseIdPipe) producerId: number, @Param('productId', ParseIdPipe) productId: number, @Body() dto: UpdateProductDto, @CurrentUser() user: { id: number; role: UserRole }): Promise<ManagedProductDto> {
    return this.producersService.updateProduct(producerId, productId, dto, user.id);
  }
}