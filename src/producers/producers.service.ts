import { ManagedProducerDto } from '../dto/managed-producer.dto';
import { ManagedProducerQueryDto } from '../dto/managed-producer-query.dto';
import { UpdateManagedProducerDto } from '../dto/update-managed-producer.dto';
import { AdminProducerStatisticsDto } from '../dto/admin-producer-statistics.dto';
import { IsNull } from 'typeorm';
import { ProducerPageDto } from '../dto/producer-page.dto';
import { ManagedProducerPageDto } from '../dto/managed-producer-page.dto';
import { ProductPageDto } from '../dto/product-page.dto';
import { ProducerQueryDto } from '../dto/producer-query.dto';
import { ProducerProductsQueryDto } from '../dto/producer-products-query.dto';
import { CategoryEntity } from '../models/category.entity';
import { CategoryNotFoundError } from '../common/errors/category-not-found.error';
import { ProducerSustainabilityAttributeEntity } from '../models/producer-sustainability-attribute.entity';
import { SustainabilityAttributeEntity, SustainabilityScope } from '../models/sustainability-attribute.entity';
import { SustainabilityAttributeDto } from '../dto/product-green-footprint.dto';
import { In } from 'typeorm';
import { ManagedProductQueryDto } from '../dto/managed-product-query.dto';
import { SessionsService } from '../auth/sessions.service';
import { AuthService } from '../auth/auth.service';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { Injectable, BadRequestException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager, DataSource } from 'typeorm';
import { ProducerEntity } from '../models/producer.entity';
import { UserEntity, UserRole } from '../models/user.entity';
import { PaginationDto } from '../dto/pagination.dto';
import { ProducerSummaryDto } from '../dto/producer-summary.dto';
import { ProducerDetailDto } from '../dto/producer-detail.dto';
import { ProducerStatisticsDto } from '../dto/producer-statistics.dto';
import { StatisticsQueryDto } from '../dto/statistics-query.dto';
import { ProducerNotFoundError } from '../common/errors/producer-not-found.error';
import { ProducerMapper } from './producer.mapper';
import { ProductsService } from '../products/products.service';
import { CreateProductDto } from '../dto/create-product.dto';
import { ManagedProductDto } from '../dto/managed-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import * as argon2 from 'argon2';
import { CreateProducerDto } from '../dto/create-producer.dto';
import { ProducerProfileDto } from '../dto/producer-profile.dto';
import { DuplicateEmailError } from '../common/errors/duplicate-email.error';
import { UpdateUserStatusDto } from '../dto/update-user-status.dto';
import { UpdateProducerDto } from '../dto/update-producer.dto';
import { ProductImageDto } from '../dto/product-image.dto';
import { FilesService } from '../files/files.service';
import { FileEntity } from '../models/file.entity';

@Injectable()
export class ProducersService {

    constructor(
        @InjectRepository(ProducerEntity)
        private readonly producersRepository: Repository<ProducerEntity>,
        private readonly productsService: ProductsService,
        private readonly dataSource: DataSource,
        private readonly filesService: FilesService,
        private readonly sessionsService: SessionsService,
        private readonly authService: AuthService) { }

    async create(dto: CreateProducerDto): Promise<ProducerProfileDto> {
        const email = dto.email.trim().toLowerCase();
        const firstName = dto.firstName.trim();
        const businessName = dto.businessName.trim();

        if (!firstName || !dto.lastName.trim() || !businessName) {
            throw new BadRequestException('El nombre, apellido y nombre comercial son obligatorios.');
        }

        if (dto.privacyAccepted !== true) {
            throw new BadRequestException('Debe aceptar la política de privacidad.');
        }

        await this.validateEmail(email);

        const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });

        return this.dataSource.transaction(async manager => {
            const user = manager.create(UserEntity, {
                email,
                passwordHash,
                firstName,
                lastName: dto.lastName?.trim() || null,
                phone: dto.phone?.trim() || null,
                profileFileId: null,
                role: UserRole.PRODUCER,
                isActive: true,
                privacyAcceptedAt: new Date(),
            });

            const savedUser = await manager.save(user);

            await this.validateCategory(dto.categoryId, manager);

            const producer = manager.create(ProducerEntity, {
                categoryId: dto.categoryId ?? null,
                instagramUrl: dto.instagramUrl ?? null,
                facebookUrl: dto.facebookUrl ?? null,
                videoUrl: dto.videoUrl ?? null,
                videoDescription: dto.videoDescription?.trim() || null,
                userId: savedUser.id,
                businessName,
                description: dto.description?.trim() || null,
                shortDescription: dto.shortDescription?.trim() || null,
                location: dto.location?.trim() || null,
                websiteUrl: dto.websiteUrl?.trim() || null,
                logoFileId: null,
                bannerFileId: null,
            });

            const savedProducer = await manager.save(producer);

            await this.saveSustainabilityAttributes(savedProducer.id, dto.sustainabilityAttributeIds ?? [], manager);

            const createdProducer = await this.findProducer(savedProducer.id, manager);

            return ProducerMapper.toProfileDto(
                createdProducer,
                await this.findSustainabilityAttributes(savedProducer.id, manager),
            );
        });
    }

    async findAll(pagination: ProducerQueryDto): Promise<ProducerPageDto> {
        const { page, size, sortBy, sortDirection, categoryId } = pagination;
        const allowedSortFields = ['id', 'businessName', 'location', 'createdAt'];

        if (!allowedSortFields.includes(sortBy)) {
            throw new BadRequestException('Campo de ordenamiento inválido.');
        }

        const query = this.producersRepository.createQueryBuilder('producer')
            .innerJoinAndSelect('producer.user', 'user')
            .leftJoinAndSelect('producer.category', 'category')
            .where('user.isActive = true')
            .andWhere('producer.deletedAt IS NULL')
            .andWhere('user.role = :role', { role: UserRole.PRODUCER });

        if (categoryId !== undefined) {
            query.andWhere('producer.categoryId = :categoryId', { categoryId });
        }

        query.orderBy(`producer.${sortBy}`, sortDirection);

        if (sortBy !== 'id') {
            query.addOrderBy('producer.id', 'ASC');
        }

        const [producers, totalElements] = await query
            .skip(page * size)
            .take(size)
            .getManyAndCount();

        return {
            content: producers.map(producer => ProducerMapper.toSummaryDto(producer)),
            page,
            size,
            totalElements,
            totalPages: Math.ceil(totalElements / size),
            sortBy,
            sortDirection,
        };
    }

    async findManagedProducers(pagination: ManagedProducerQueryDto): Promise<ManagedProducerPageDto> {
        const { page, size, sortBy, sortDirection, search, categoryId, isActive } = pagination;
        const allowedSortFields = ['id', 'businessName', 'location', 'createdAt', 'firstName', 'lastName', 'email', 'isActive', 'lastLoginAt'];

        if (!allowedSortFields.includes(sortBy)) {
            throw new BadRequestException('Campo de ordenamiento inválido.');
        }

        const userFields = ['firstName', 'lastName', 'email', 'isActive', 'lastLoginAt'];
        const sortField = userFields.includes(sortBy) ? `user.${sortBy}` : `producer.${sortBy}`;

        const query = this.producersRepository.createQueryBuilder('producer')
            .innerJoinAndSelect('producer.user', 'user')
            .leftJoinAndSelect('producer.category', 'category')
            .where('user.role = :role', { role: UserRole.PRODUCER })
            .andWhere('producer.deletedAt IS NULL');

        if (categoryId !== undefined) {
            query.andWhere('producer.categoryId = :categoryId', { categoryId });
        }

        if (isActive !== undefined) {
            query.andWhere('user.isActive = :isActive', { isActive });
        }

        if (search?.trim()) {
            query.andWhere(
                `(producer.businessName ILIKE :search OR
                  user.firstName ILIKE :search OR
                  user.lastName ILIKE :search OR
                  user.email ILIKE :search OR
                  CONCAT_WS(' ', user.firstName, user.lastName) ILIKE :search OR
                  ('PRO-' || LPAD(producer.id::text, GREATEST(3, LENGTH(producer.id::text)), '0')) ILIKE :search)`,
                { search: `%${search.trim()}%` },
            );
        }

        query.orderBy(sortField, sortDirection);

        if (sortBy !== 'id') {
            query.addOrderBy('producer.id', 'ASC');
        }

        const [producers, totalElements] = await query.skip(page * size).take(size).getManyAndCount();

        return {
            content: await Promise.all(producers.map(producer => this.toManagedProducerDto(producer))),
            page,
            size,
            totalElements,
            totalPages: Math.ceil(totalElements / size),
            sortBy,
            sortDirection,
        };
    }

    async findOne(producerId: number): Promise<ProducerDetailDto> {
        const producer = await this.findProducer(producerId);
        return ProducerMapper.toDetailDto(producer, await this.findSustainabilityAttributes(producerId));
    }

    async changePassword(producerId: number, dto: ChangePasswordDto, userId: number): Promise<void> {

        await this.validateOwnership(producerId, userId);
        await this.authService.changePassword(userId, dto);
    }

    async updateProfile(producerId: number, dto: UpdateProducerDto, userId: number): Promise<ProducerProfileDto> {

        if (!Object.values(dto).some(value => value !== undefined)) {
            throw new BadRequestException('Debe proporcionar al menos un atributo para actualizar.');
        }

        await this.dataSource.transaction(async manager => {
            await this.validateOwnership(producerId, userId, manager);

            const producer = await this.findProducer(producerId, manager);
            const user = producer.user;

            if (dto.email !== undefined) {
                const email = dto.email.trim().toLowerCase();
                await this.validateEmail(email, user.id);
                user.email = email;
            }

            if (dto.firstName !== undefined) {
                const firstName = dto.firstName.trim();

                if (!firstName) {
                    throw new BadRequestException('El nombre es obligatorio.');
                }

                user.firstName = firstName;
            }

            if (dto.lastName !== undefined) {
                user.lastName = dto.lastName?.trim() || null;
            }

            if (dto.phone !== undefined) {
                user.phone = dto.phone?.trim() || null;
            }

            if (dto.businessName !== undefined) {
                const businessName = dto.businessName.trim();

                if (!businessName) {
                    throw new BadRequestException('El nombre comercial es obligatorio.');
                }

                producer.businessName = businessName;
            }

            if (dto.shortDescription !== undefined) {
                producer.shortDescription = dto.shortDescription?.trim() || null;
            }

            if (dto.description !== undefined) {
                producer.description = dto.description?.trim() || null;
            }

            if (dto.location !== undefined) {
                producer.location = dto.location?.trim() || null;
            }

            if (dto.websiteUrl !== undefined) {
                producer.websiteUrl = dto.websiteUrl?.trim() || null;
            }

            if (dto.categoryId !== undefined) {
                await this.validateCategory(dto.categoryId, manager);
                producer.categoryId = dto.categoryId;
            }

            if (dto.instagramUrl !== undefined) producer.instagramUrl = dto.instagramUrl;
            if (dto.facebookUrl !== undefined) producer.facebookUrl = dto.facebookUrl;
            if (dto.videoUrl !== undefined) producer.videoUrl = dto.videoUrl;
            if (dto.videoDescription !== undefined) producer.videoDescription = dto.videoDescription?.trim() || null;

            if (dto.sustainabilityAttributeIds !== undefined) {
                await this.saveSustainabilityAttributes(producer.id, dto.sustainabilityAttributeIds, manager);
            }

            user.updatedAt = new Date();
            producer.updatedAt = new Date();

            await manager.update(UserEntity, user.id, {
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                updatedAt: user.updatedAt,
            });

            await manager.update(ProducerEntity, producer.id, {
                categoryId: producer.categoryId,
                instagramUrl: producer.instagramUrl,
                facebookUrl: producer.facebookUrl,
                videoUrl: producer.videoUrl,
                videoDescription: producer.videoDescription,
                businessName: producer.businessName,
                description: producer.description,
                shortDescription: producer.shortDescription,
                location: producer.location,
                websiteUrl: producer.websiteUrl,
                updatedAt: producer.updatedAt,
            });
        });

        return this.findProfile(producerId, userId);
    }

    async uploadImage(producerId: number, archivo: Express.Multer.File, userId: number, domain: 'perfiles' | 'logos' | 'banners'): Promise<ProducerProfileDto> {

        let storageKey: string | undefined;

        try {
            const previousStorageKey = await this.dataSource.transaction(async manager => {

                await this.validateOwnership(producerId, userId, manager);

                const producer = await manager.findOne(ProducerEntity, {
                    where: { id: producerId, userId },
                    lock: { mode: 'pessimistic_write' },
                });

                const user = await manager.findOne(UserEntity, {
                    where: { id: userId, isActive: true },
                    lock: { mode: 'pessimistic_write' },
                });

                if (!producer || !user) {
                    throw new ForbiddenException('Usuario no autorizado.');
                }

                const previousFileId = domain === 'perfiles' ? user.profileFileId : domain === 'logos' ? producer.logoFileId : producer.bannerFileId;

                const file = await this.filesService.saveImage(archivo, domain, manager);

                storageKey = file.storageKey;

                if (domain === 'perfiles') {

                    await manager.update(UserEntity, user.id, {
                        profileFileId: file.id,
                        updatedAt: new Date(),
                    });

                } else if (domain === 'logos') {

                    await manager.update(ProducerEntity, producer.id, {
                        logoFileId: file.id,
                        updatedAt: new Date(),
                    });

                } else {

                    await manager.update(ProducerEntity, producer.id, {
                        bannerFileId: file.id,
                        updatedAt: new Date(),
                    });
                }

                if (previousFileId) {

                    const previousFile = await manager.findOne(FileEntity, {
                        where: { id: previousFileId },
                    });

                    if (previousFile) {
                        await manager.delete(FileEntity, previousFile.id);

                        return previousFile.storageKey;
                    }
                }

                return undefined;
            });

            if (previousStorageKey) {
                await this.filesService.deletePhysicalImage(previousStorageKey);
            }

        } catch (error) {
            if (storageKey) {
                await this.filesService.deletePhysicalImage(storageKey);
            }

            throw error;
        }

        const producer = await this.findProducer(producerId);

        return ProducerMapper.toProfileDto(producer, await this.findSustainabilityAttributes(producer.id));
    }

    async findProductsByProducer(producerId: number, pagination: ProducerProductsQueryDto): Promise<ProductPageDto> {

        await this.findProducer(producerId);

        return this.productsService.findProductsByProducer(producerId, pagination);
    }

    async findProfile(producerId: number, userId: number): Promise<ProducerProfileDto> {
        await this.validateOwnership(producerId, userId);
        return this.findManagedProducer(producerId);
    }

    async getStatistics(producerId: number, query: StatisticsQueryDto, userId: number): Promise<ProducerStatisticsDto> {
        await this.validateOwnership(producerId, userId);

        const products = await this.dataSource.query(
            `
        SELECT
            COUNT(*) AS "totalProducts",

            COUNT(*) FILTER (
                WHERE publication_status = 'PUBLISHED'
            ) AS "publishedProducts",

            COUNT(*) FILTER (
                WHERE publication_status = 'UNPUBLISHED'
            ) AS "unpublishedProducts",

            COUNT(*) FILTER (
                WHERE publication_status = 'DRAFT'
            ) AS "draftProducts",

            COUNT(*) FILTER (
                WHERE publication_status = 'ARCHIVED'
            ) AS "archivedProducts",

            COUNT(*) FILTER (
                WHERE publication_status = 'PUBLISHED'
                AND NOT EXISTS (
                    SELECT 1
                    FROM product_variants pv
                    WHERE pv.product_id = products.id
                    AND pv.is_active = true
                    AND pv.stock > 0
                )
            ) AS "outOfStockProducts"

        FROM products
        WHERE producer_id = $1
          AND deleted_at IS NULL
        `,
            [producerId],
        );

        const sales = await this.dataSource.query(
            `
        SELECT
            COALESCE(
                SUM(
                    oi.quantity - COALESCE(returned.quantity, 0)
                ),
                0
            ) AS "netUnitsSold",

            COALESCE(
                SUM(
                    (oi.quantity - COALESCE(returned.quantity, 0))
                    * oi.unit_price
                ),
                0
            ) AS "netSales",

            COALESCE(
                SUM(
                    (oi.quantity - COALESCE(returned.quantity, 0))
                    * oi.unit_co2_avoided
                ),
                0
            ) AS "co2Avoided"

        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN products p ON p.id = oi.product_id

        LEFT JOIN (
            SELECT
                ri.order_item_id,
                SUM(ri.quantity) AS quantity
            FROM return_items ri
            JOIN returns r ON r.id = ri.return_id
            WHERE r.status = 'COMPLETED'
            GROUP BY ri.order_item_id
        ) returned ON returned.order_item_id = oi.id

        WHERE p.producer_id = $1
          AND o.status = 'DELIVERED'
          AND (
              $2::text IS NULL
              OR o.delivered_at >= (
                  DATE_TRUNC(
                      $2::text,
                      NOW() AT TIME ZONE 'America/Santiago'
                  ) AT TIME ZONE 'America/Santiago'
              )
          )
        `,
            [producerId, query.period ?? null],
        );

        return {
            producerId,

            totalProducts:
                Number(products[0].totalProducts),

            publishedProducts:
                Number(products[0].publishedProducts),

            unpublishedProducts:
                Number(products[0].unpublishedProducts),

            draftProducts:
                Number(products[0].draftProducts),

            archivedProducts:
                Number(products[0].archivedProducts),

            outOfStockProducts:
                Number(products[0].outOfStockProducts),

            netUnitsSold:
                Number(sales[0].netUnitsSold),

            netSales:
                Number(sales[0].netSales),



            co2Avoided:
                Number(sales[0].co2Avoided),
        };
    }

    async createProduct(producerId: number, dto: CreateProductDto, userId: number): Promise<ManagedProductDto> {
        await this.validateOwnership(producerId, userId);
        return this.productsService.create(producerId, dto);
    }

    async findManagedProduct(producerId: number, productId: number, userId: number): Promise<ManagedProductDto> {
        await this.validateOwnership(producerId, userId);
        return this.productsService.findManagedProduct(producerId, productId);
    }

    async validateOwnership(producerId: number, userId: number, manager?: EntityManager): Promise<void> {

        const producer = await this.findProducer(producerId, manager);

        if (producer.userId !== userId) {
            throw new ForbiddenException(
                'No tienes permisos para acceder a este perfil.',
            );
        }
    }

    async updateProduct(producerId: number, productId: number, dto: UpdateProductDto, userId: number): Promise<ManagedProductDto> {

        await this.validateOwnership(producerId, userId);

        return this.productsService.update(producerId, productId, dto);
    }

    async removeProduct(producerId: number, productId: number, userId: number): Promise<void> {

        await this.validateOwnership(producerId, userId);

        return this.productsService.remove(producerId, productId);
    }

    async addProductImage(producerId: number, productId: number, archivo: Express.Multer.File, userId: number): Promise<ProductImageDto> {

        await this.validateOwnership(producerId, userId);

        return this.productsService.addImage(producerId, productId, archivo);
    }

    async setPrimaryProductImage(producerId: number, productId: number, imageId: number, userId: number): Promise<ProductImageDto> {

        await this.validateOwnership(producerId, userId);

        return this.productsService.setPrimaryImage(producerId, productId, imageId);
    }

    async deleteProductImage(producerId: number, productId: number, imageId: number, userId: number): Promise<void> {

        await this.validateOwnership(producerId, userId);

        return this.productsService.deleteImage(producerId, productId, imageId);
    }

    async findManagedProducts(producerId: number, pagination: ManagedProductQueryDto, userId: number) {

        await this.validateOwnership(producerId, userId);

        return this.productsService.findManagedProducts(producerId, pagination);
    }

    async findManagedProducer(producerId: number): Promise<ProducerProfileDto> {
        const producer = await this.findProducer(producerId, undefined, false);
        return ProducerMapper.toProfileDto(producer, await this.findSustainabilityAttributes(producer.id));
    }

    private async toManagedProducerDto(producer: ProducerEntity): Promise<ManagedProducerDto> {

        const [indicators] = await this.dataSource.query(`
            SELECT
                (
                    SELECT COUNT(*)
                    FROM user_sessions
                    WHERE user_id = $2
                    AND revoked_at IS NULL
                    AND expires_at > NOW()
                ) AS "activeSessions",
                (
                    SELECT COUNT(*)
                    FROM products
                    WHERE producer_id = $1
                    AND publication_status = 'PUBLISHED'
                    AND deleted_at IS NULL
                ) AS "publishedProducts",
                (
                    SELECT COUNT(DISTINCT o.id)
                    FROM orders o
                    JOIN order_items oi ON oi.order_id = o.id
                    JOIN products p ON p.id = oi.product_id
                    WHERE p.producer_id = $1
                    AND o.status IN ('CONFIRMED', 'PREPARING', 'READY_TO_SHIP', 'SHIPPED')
                ) AS "pendingOrders"
        `, [producer.id, producer.userId]);

        return {
            ...ProducerMapper.toProfileDto(producer, await this.findSustainabilityAttributes(producer.id)),
            producerCode: `PRO-${String(producer.id).padStart(3, '0')}`,
            lastLoginAt: producer.user.lastLoginAt?.toISOString() ?? null,
            activeSessions: producer.user.isActive ? Number(indicators.activeSessions) : 0,
            publishedProducts: Number(indicators.publishedProducts),
            pendingOrders: Number(indicators.pendingOrders),
        };
    }

    async findAdministrativeDetail(producerId: number): Promise<ManagedProducerDto> {
        const producer = await this.findProducer(producerId, undefined, false);
        return this.toManagedProducerDto(producer);
    }

    async getAdminStatistics(): Promise<AdminProducerStatisticsDto> {
        const [statistics] = await this.dataSource.query(`
            SELECT
                COUNT(*) AS "totalProducers",
                COUNT(*) FILTER (WHERE u.is_active = true) AS "activeProducers",
                COUNT(*) FILTER (WHERE u.is_active = false) AS "inactiveProducers"
            FROM producers p
            JOIN users u ON u.id = p.user_id
            WHERE p.deleted_at IS NULL
            AND u.role = 'PRODUCER'
        `);

        return {
            totalProducers: Number(statistics.totalProducers),
            activeProducers: Number(statistics.activeProducers),
            inactiveProducers: Number(statistics.inactiveProducers),
        };
    }

    async updateManagedProducer(producerId: number, dto: UpdateManagedProducerDto): Promise<ManagedProducerDto> {
        if (!Object.values(dto).some(value => value !== undefined)) {
            throw new BadRequestException('Debe proporcionar al menos un atributo para actualizar.');
        }

        await this.dataSource.transaction(async manager => {
            const producer = await manager.findOne(ProducerEntity, {
                where: { id: producerId, deletedAt: IsNull() },
                lock: { mode: 'pessimistic_write' },
            });

            if (!producer) {
                throw new ProducerNotFoundError();
            }

            const user = await manager.findOne(UserEntity, {
                where: { id: producer.userId, role: UserRole.PRODUCER },
                lock: { mode: 'pessimistic_write' },
            });

            if (!user) {
                throw new ProducerNotFoundError();
            }

            const previousEmail = user.email;

            if (dto.email !== undefined) {
                const email = dto.email.trim().toLowerCase();
                await this.validateEmail(email, user.id);
                user.email = email;
            }

            if (dto.firstName !== undefined) {
                if (!dto.firstName.trim()) {
                    throw new BadRequestException('El nombre es obligatorio.');
                }

                user.firstName = dto.firstName.trim();
            }

            if (dto.lastName !== undefined) {
                if (!dto.lastName?.trim()) {
                    throw new BadRequestException('El apellido es obligatorio.');
                }

                user.lastName = dto.lastName.trim();
            }

            if (dto.phone !== undefined) {
                user.phone = dto.phone?.trim() || null;
            }

            if (dto.businessName !== undefined) {
                if (!dto.businessName.trim()) {
                    throw new BadRequestException('El nombre comercial es obligatorio.');
                }

                producer.businessName = dto.businessName.trim();
            }

            if (dto.categoryId !== undefined) {
                await this.validateCategory(dto.categoryId, manager);
                producer.categoryId = dto.categoryId;
            }

            await manager.update(UserEntity, user.id, {
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                updatedAt: new Date(),
            });

            await manager.update(ProducerEntity, producer.id, {
                businessName: producer.businessName,
                categoryId: producer.categoryId,
                updatedAt: new Date(),
            });

            if (previousEmail !== user.email) {
                await this.sessionsService.revokeAllSessions(user.id, manager);
            }
        });

        return this.findAdministrativeDetail(producerId);
    }

    async updateStatus(producerId: number, dto: UpdateUserStatusDto): Promise<ProducerProfileDto> {

        await this.dataSource.transaction(async manager => {
            const producer = await manager.findOne(ProducerEntity, {
                where: { id: producerId, deletedAt: IsNull() },
                lock: { mode: 'pessimistic_write' },
            });

            if (!producer) {
                throw new ProducerNotFoundError();
            }

            await manager.update(UserEntity, producer.userId, {
                isActive: dto.isActive,
                updatedAt: new Date(),
            });

            if (!dto.isActive) {
                await this.sessionsService.revokeAllSessions(producer.userId, manager);
            }
        });

        return this.findManagedProducer(producerId);
    }

    async removeProducer(producerId: number): Promise<void> {

        await this.dataSource.transaction(async manager => {
            const producer = await manager.findOne(ProducerEntity, {
                where: { id: producerId, deletedAt: IsNull() },
                lock: { mode: 'pessimistic_write' },
            });

            if (!producer) {
                throw new ProducerNotFoundError();
            }

            const user = await manager.findOne(UserEntity, {
                where: { id: producer.userId, role: UserRole.PRODUCER },
                lock: { mode: 'pessimistic_write' },
            });

            if (!user) {
                throw new ProducerNotFoundError();
            }

            const [result] = await manager.query(`
                SELECT EXISTS (
                    SELECT 1
                    FROM orders o
                    JOIN order_items oi ON oi.order_id = o.id
                    JOIN products p ON p.id = oi.product_id
                    WHERE p.producer_id = $1
                    AND o.status IN ('CONFIRMED', 'PREPARING', 'READY_TO_SHIP', 'SHIPPED')
                ) AS "hasPendingOrders"
            `, [producerId]);

            if (result.hasPendingOrders) {
                throw new ConflictException('No se puede eliminar un productor con pedidos pendientes.');
            }

            const now = new Date();

            await manager.update(UserEntity, user.id, {
                isActive: false,
                updatedAt: now,
            });

            await manager.update(ProducerEntity, producer.id, {
                deletedAt: now,
                updatedAt: now,
            });

            await this.sessionsService.revokeAllSessions(user.id, manager);
        });
    }

    private async validateEmail(email: string, userId?: number): Promise<void> {
        const existingUser = await this.dataSource.getRepository(UserEntity)
            .createQueryBuilder('user')
            .where('LOWER(user.email) = :email', { email })
            .getOne();

        if (existingUser && existingUser.id !== userId) {
            throw new DuplicateEmailError();
        }
    }

    private async findProducer(producerId: number, manager?: EntityManager, requireActive: boolean = true): Promise<ProducerEntity> {
        if (!Number.isInteger(producerId) || producerId <= 0) {
            throw new BadRequestException('El identificador debe ser un número entero positivo.');
        }

        const repository = manager ? manager.getRepository(ProducerEntity) : this.producersRepository;

        const producer = await repository.findOne({
            where: {
                id: producerId,
                deletedAt: IsNull(),
                user: {
                    role: UserRole.PRODUCER,
                    ...(requireActive ? { isActive: true } : {}),
                },
            },
            relations: { user: true, category: true },
        });

        if (!producer) {
            throw new ProducerNotFoundError();
        }

        return producer;
    }

    async findAvailableSustainabilityAttributes(): Promise<SustainabilityAttributeDto[]> {
        const attributes = await this.dataSource.getRepository(SustainabilityAttributeEntity).find({
            where: {
                isActive: true,
                scope: In([SustainabilityScope.PRODUCER, SustainabilityScope.BOTH]),
            },
            order: { id: 'ASC' },
        });

        return attributes.map(attribute => ({
            id: attribute.id,
            name: attribute.name,
            description: attribute.description,
            classification: attribute.classification,
        }));
    }

    private async validateCategory(categoryId: number | null | undefined, manager: EntityManager): Promise<void> {
        if (categoryId === null || categoryId === undefined) return;

        const exists = await manager.exists(CategoryEntity, { where: { id: categoryId } });

        if (!exists) {
            throw new CategoryNotFoundError();
        }
    }

    private async findSustainabilityAttributes(producerId: number, manager: EntityManager = this.dataSource.manager): Promise<SustainabilityAttributeDto[]> {
        const relations = await manager.find(ProducerSustainabilityAttributeEntity, {
            where: {
                producerId,
                sustainabilityAttribute: {
                    isActive: true,
                    scope: In([SustainabilityScope.PRODUCER, SustainabilityScope.BOTH]),
                },
            },
            relations: { sustainabilityAttribute: true },
            order: { sustainabilityAttributeId: 'ASC' },
        });

        return relations.map(({ sustainabilityAttribute: attribute }) => ({
            id: attribute.id,
            name: attribute.name,
            description: attribute.description,
            classification: attribute.classification,
        }));
    }

    private async saveSustainabilityAttributes(producerId: number, attributeIds: number[], manager: EntityManager): Promise<void> {
        if (attributeIds.length > 0) {
            const attributes = await manager.find(SustainabilityAttributeEntity, {
                where: {
                    id: In(attributeIds),
                    isActive: true,
                    scope: In([SustainabilityScope.PRODUCER, SustainabilityScope.BOTH]),
                },
            });

            if (attributes.length !== attributeIds.length) {
                throw new BadRequestException('Existen atributos de sustentabilidad inválidos o inactivos.');
            }
        }

        await manager.delete(ProducerSustainabilityAttributeEntity, { producerId });

        if (attributeIds.length > 0) {
            await manager.save(ProducerSustainabilityAttributeEntity, attributeIds.map(attributeId => ({
                producerId,
                sustainabilityAttributeId: attributeId,
            })));
        }
    }
}
