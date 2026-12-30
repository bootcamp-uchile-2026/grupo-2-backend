import { ProductVariantsService } from '../products/product-variants.service';
import { ProductVariantEntity } from '../models/product-variant.entity';
import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { CartEntity } from '../models/cart.entity';
import { CartItemEntity } from '../models/cart-item.entity';
import { ProductEntity, ProductPublicationStatus, isCompleteProduct } from '../models/product.entity';
import { ProductImageEntity } from '../models/product-image.entity';
import { UserRole } from '../models/user.entity';
import { CustomersService } from '../customers/customers.service';
import { ProductsService } from '../products/products.service';
import { AddCartItemDto } from '../dto/add-cart-item.dto';
import { UpdateCartItemDto } from '../dto/update-cart-item.dto';
import { CartResponseDto } from '../dto/cart-response.dto';
import { CartNotFoundError } from '../common/errors/cart-not-found.error';
import { CartItemNotFoundError } from '../common/errors/cart-item-not-found.error';
import { CartMapper } from './cart.mapper';

@Injectable()
export class CartsService {

    constructor(
        @InjectRepository(CartEntity)
        private readonly cartRepository: Repository<CartEntity>,

        @InjectRepository(CartItemEntity)
        private readonly cartItemRepository: Repository<CartItemEntity>,

        @InjectRepository(ProductImageEntity)
        private readonly productImageRepository: Repository<ProductImageEntity>,

        private readonly customersService: CustomersService,
        private readonly productsService: ProductsService,
        private readonly productVariantsService: ProductVariantsService,
        private readonly dataSource: DataSource) { }

    async findOne(customerId: number, userId: number): Promise<CartResponseDto> {

        await this.customersService.validateOwnership(customerId, userId, true);

        const cart = await this.cartRepository.findOne({
            where: { customerId }
        });

        if (!cart) {
            throw new CartNotFoundError();
        }

        return this.buildResponse(cart);
    }

    async add(customerId: number, dto: AddCartItemDto, userId: number): Promise<CartResponseDto> {

        await this.customersService.validateOwnership(customerId, userId, true);

        await this.dataSource.transaction(async manager => {

            const cart = await this.findCartForUpdate(customerId, manager);
            const product = await this.lockProduct(dto.productId, manager);

            const variant = await this.productVariantsService.resolveVariant(
                product.id, dto.variantId, manager,
            );

            const item = await manager.findOne(CartItemEntity, {
                where: {
                    cartId: cart.id,
                    productVariantId: variant.id,
                },
            });

            const quantity = (item?.quantity ?? 0) + dto.quantity;

            this.validateQuantity(variant, quantity);

            if (item) {
                item.quantity = quantity;
                item.updatedAt = new Date();
                await manager.save(item);
            } else {
                await manager.save(CartItemEntity, {
                    cartId: cart.id,
                    productId: product.id,
                    productVariantId: variant.id,
                    quantity,
                });
            }

            cart.updatedAt = new Date();
            await manager.save(cart);
        });

        return this.findOne(customerId, userId);
    }

    async update(customerId: number, itemId: number, dto: UpdateCartItemDto, userId: number): Promise<CartResponseDto> {

        if (dto.quantity === undefined && dto.variantId === undefined) {
            throw new BadRequestException('Debe proporcionar una cantidad o variante.');
        }

        this.validateProductId(itemId);

        await this.customersService.validateOwnership(customerId, userId, true);

        await this.dataSource.transaction(async manager => {

            const cart = await this.findCartForUpdate(customerId, manager);

            const item = await manager.findOne(CartItemEntity, {
                where: { id: itemId, cartId: cart.id },
            });

            if (!item) {
                throw new CartItemNotFoundError();
            }

            const product = await this.lockProduct(item.productId, manager);

            const variant = await this.productVariantsService.resolveVariant(
                product.id,
                dto.variantId ?? item.productVariantId,
                manager,
            );

            if (variant.id !== item.productVariantId) {

                const existing = await manager.findOne(CartItemEntity, {
                    where: {
                        cartId: cart.id,
                        productVariantId: variant.id,
                    },
                });

                if (existing) {
                    throw new ConflictException('La variante seleccionada ya existe en el carrito.');
                }
            }

            const quantity = dto.quantity ?? item.quantity;

            this.validateQuantity(variant, quantity);

            item.productVariantId = variant.id;
            item.quantity = quantity;
            item.updatedAt = new Date();

            await manager.save(item);

            cart.updatedAt = new Date();
            await manager.save(cart);
        });

        return this.findOne(customerId, userId);
    }

    async remove(customerId: number, itemId: number, userId: number): Promise<void> {

        this.validateProductId(itemId);

        await this.customersService.validateOwnership(customerId, userId, true);

        await this.dataSource.transaction(async manager => {

            const cart = await this.findCartForUpdate(customerId, manager);

            const result = await manager.delete(CartItemEntity, {
                id: itemId,
                cartId: cart.id,
            });

            if (result.affected === 0) {
                throw new CartItemNotFoundError();
            }

            cart.updatedAt = new Date();
            await manager.save(cart);
        });
    }

    private async lockProduct(productId: number, manager: EntityManager): Promise<ProductEntity> {

        const product = await manager.findOne(ProductEntity, {
            where: { id: productId },
            lock: { mode: 'pessimistic_write' },
        });

        if (!product) {
            throw new ConflictException('El producto no está disponible.');
        }

        const currentProduct = await manager.findOne(ProductEntity, {
            where: { id: productId },
            relations: {
                producer: { user: true },
            },
        });

        if (!currentProduct ||
            !isCompleteProduct(currentProduct) ||
            currentProduct.publicationStatus !== ProductPublicationStatus.PUBLISHED ||
            currentProduct.deletedAt !== null ||
            !currentProduct.producer.user.isActive ||
            currentProduct.producer.user.role !== UserRole.PRODUCER) {

            throw new ConflictException('El producto no está disponible.');
        }

        return currentProduct;
    }

    async clear(customerId: number, userId: number): Promise<void> {
        await this.customersService.validateOwnership(customerId, userId, true);

        await this.dataSource.transaction(async manager => {

            const cart = await this.findCartForUpdate(
                customerId,
                manager);

            await manager.delete(CartItemEntity, {
                cartId: cart.id,
            });

            cart.updatedAt = new Date();

            await manager.save(cart)
        });
    }

    async findCartForUpdate(customerId: number, manager: EntityManager): Promise<CartEntity> {

        const cart = await manager.findOne(CartEntity, {
            where: { customerId },
            lock: {
                mode: 'pessimistic_write'},
        });

        if (!cart) {
            throw new CartNotFoundError();
        }
        return cart;
    }

    private async buildResponse(cart: CartEntity): Promise<CartResponseDto> {

        const items = await this.cartItemRepository.find({
            where: {
                cartId: cart.id,
            },
            relations: {
                productVariant: true,
                product: {
                    producer: {
                        user: true,
                    },
                },
            },
            order: {
                createdAt: 'ASC',
                productId: 'ASC',
            },
        });

        if (items.length === 0) {
            return CartMapper.toResponseDto(cart, []);
        }

        const productIds = items.map(item => item.productId);

        const images = await this.productImageRepository.find({
            where: {
                productId: In(productIds),
                isPrimary: true
            },
        });

        const imageMap = new Map(
            images.map(image => [
                image.productId,
                image.fileId]),
        );

        const now = new Date();

        const responseItems = items.map(item => {
            const product = item.product;
            const producerUser = product.producer.user;

            if (!isCompleteProduct(product)) {
                throw new BadRequestException('El carrito contiene un producto incompleto.');
            }

            const available =
                product.publicationStatus === ProductPublicationStatus.PUBLISHED &&
                product.deletedAt === null &&
                producerUser.isActive &&
                producerUser.role === UserRole.PRODUCER &&
                item.productVariant.isActive &&
                item.productVariant.stock >= item.quantity;

            return CartMapper.toItemResponseDto(
                item,
                this.productsService.getActiveOfferPrice(product, now),
                this.productsService.calculateGreenPoints(
                    product.co2Avoided,
                ),
                imageMap.get(product.id) ?? null,
                available,
            );
        });

        return CartMapper.toResponseDto(cart, responseItems);
    }

    private validateQuantity(variant: ProductVariantEntity, quantity: number): void {

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 3) {
            throw new BadRequestException(
                'La cantidad debe ser un número entero entre 1 y 3.');
        }

        if (quantity > variant.stock) {
            throw new ConflictException(
                'La cantidad solicitada supera el stock disponible.');
        }
    }

    private validateProductId(productId: number): void {

        if (!Number.isInteger(productId) || productId <= 0) {
            throw new BadRequestException(
                'El identificador debe ser un número entero positivo.',
            );
        }
    }
}