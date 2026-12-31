import {
  ImageNotFoundError,
  InvalidCategoryError,
  InvalidRequestError,
  ResourceConflictError,
} from '../common/errors/domain.error';
import { imageUrl } from '../common/utils/image-url';
import { toPage } from '../common/utils/to-page';
import { ManagedProductPageDto } from '../dto/managed-product-page.dto';
import { ProductPageDto } from '../dto/product-page.dto';
import { ProducerProductsQueryDto } from '../dto/producer-products-query.dto';
import { OrderItemEntity } from '../models/order-item.entity';
import { StockNotificationDeliveryService } from '../stock-notifications/stock-notification-delivery.service';
import { ProductVariantsService } from './product-variants.service';
import { ManagedProductSummaryDto } from '../dto/managed-product-summary.dto';
import { ManagedProductQueryDto } from '../dto/managed-product-query.dto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder, In, IsNull, EntityManager, DataSource } from 'typeorm';
import { ProductEntity, ProductPublicationStatus, isCompleteProduct } from '../models/product.entity';
import { ProductMaterialEntity } from '../models/product-material.entity';
import { ProductImageEntity } from '../models/product-image.entity';
import { ReviewEntity } from '../models/review.entity';
import { UserRole } from '../models/user.entity';
import { ProductSustainabilityAttributeEntity } from '../models/product-sustainability-attribute.entity';
import { FoodDetailEntity } from '../models/food-detail.entity';
import { PersonalCareDetailEntity } from '../models/personal-care-detail.entity';
import { GardenDetailEntity } from '../models/garden-detail.entity';
import { HomeCleaningDetailEntity } from '../models/home-cleaning-detail.entity';
import { WellnessDetailEntity } from '../models/wellness-detail.entity';
import { PetDetailEntity } from '../models/pet-detail.entity';
import { CraftDetailEntity } from '../models/craft-detail.entity';
import { PaginationDto } from '../dto/pagination.dto';
import { ProductQueryDto } from '../dto/product-query.dto';
import { ProductSummaryDto } from '../dto/product-summary.dto';
import { ProductDetailDto } from '../dto/product-detail.dto';
import { BestSellingProductDto } from '../dto/best-selling-product.dto';
import { ProductGreenFootprintDto } from '../dto/product-green-footprint.dto';
import { ProductReviewDto } from '../dto/product-review.dto';
import { FavoriteProductDto } from '../dto/favorite-product.dto';
import { ProductNotFoundError } from '../common/errors/product-not-found.error';
import { ProductMapper } from './product.mapper';
import { FavoriteEntity } from '../models/favorite.entity';
import { CategoryEntity } from '../models/category.entity';
import {
  SustainabilityAttributeEntity,
  SustainabilityClassification,
  SustainabilityScope,
} from '../models/sustainability-attribute.entity';
import { SustainabilityAttributeDto, SustainabilityAttributeGroupDto } from '../dto/product-green-footprint.dto';
import { CreateProductDto } from '../dto/create-product.dto';
import { ManagedProductDto } from '../dto/managed-product.dto';
import { ProductSpecializedDetailsDto } from '../dto/product-specialized-details.dto';
import { InvalidProductError } from '../common/errors/invalid-product.error';
import { UpdateProductDto } from '../dto/update-product.dto';
import { FilesService } from '../files/files.service';
import { ProductImageDto } from '../dto/product-image.dto';
import { FileEntity } from '../models/file.entity';

@Injectable()
export class ProductsService {
  constructor(
    private readonly stockNotificationDeliveryService: StockNotificationDeliveryService,
    @InjectRepository(ProductEntity)
    private readonly productsRepository: Repository<ProductEntity>,

    @InjectRepository(ProductImageEntity)
    private readonly productImagesRepository: Repository<ProductImageEntity>,

    @InjectRepository(ReviewEntity)
    private readonly reviewsRepository: Repository<ReviewEntity>,

    @InjectRepository(ProductSustainabilityAttributeEntity)
    private readonly sustainabilityRepository: Repository<ProductSustainabilityAttributeEntity>,
    @InjectRepository(SustainabilityAttributeEntity)
    private readonly sustainabilityAttributesRepository: Repository<SustainabilityAttributeEntity>,

    @InjectRepository(FoodDetailEntity)
    private readonly foodDetailsRepository: Repository<FoodDetailEntity>,

    @InjectRepository(PersonalCareDetailEntity)
    private readonly personalCareDetailsRepository: Repository<PersonalCareDetailEntity>,

    @InjectRepository(GardenDetailEntity)
    private readonly gardenDetailsRepository: Repository<GardenDetailEntity>,

    @InjectRepository(HomeCleaningDetailEntity)
    private readonly homeCleaningDetailsRepository: Repository<HomeCleaningDetailEntity>,

    @InjectRepository(WellnessDetailEntity)
    private readonly wellnessDetailsRepository: Repository<WellnessDetailEntity>,

    @InjectRepository(PetDetailEntity)
    private readonly petDetailsRepository: Repository<PetDetailEntity>,

    @InjectRepository(CraftDetailEntity)
    private readonly craftDetailsRepository: Repository<CraftDetailEntity>,

    private readonly dataSource: DataSource,

    private readonly productVariantsService: ProductVariantsService,
    private readonly filesService: FilesService,
  ) {}

  async findAll(query: ProductQueryDto) {
    const now = new Date();
    const queryBuilder = this.createPublicProductsQuery();

    if (query.search && query.search.trim() !== '') {
      queryBuilder.andWhere('product.name ILIKE :search', { search: `%${query.search.trim()}%` });
    }

    if (query.categoryId !== undefined) {
      queryBuilder.andWhere('product.categoryId = :categoryId', { categoryId: query.categoryId });
    }

    if (query.producerId !== undefined) {
      queryBuilder.andWhere('product.producerId = :producerId', { producerId: query.producerId });
    }

    if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) {
      throw new InvalidRequestError('El precio mínimo no puede ser superior al precio máximo.');
    }

    const activeOffer = `product.offer_price IS NOT NULL AND product.offer_start_at <= :now AND product.offer_end_at > :now`;

    const effectivePrice = `CASE WHEN ${activeOffer} THEN product.offer_price ELSE product.price END`;

    if (query.minPrice !== undefined) {
      queryBuilder.andWhere(`(${effectivePrice}) >= :minPrice`, { minPrice: query.minPrice, now });
    }

    if (query.maxPrice !== undefined) {
      queryBuilder.andWhere(`(${effectivePrice}) <= :maxPrice`, { maxPrice: query.maxPrice, now });
    }

    if (query.available !== undefined) {
      const stock = this.productVariantsService.stockExpression();
      queryBuilder.andWhere(query.available ? `${stock} > 0` : `${stock} = 0`);
    }

    if (query.onSale !== undefined) {
      queryBuilder.andWhere(query.onSale ? `(${activeOffer})` : `NOT (${activeOffer})`, { now });
    }

    if (query.sustainabilityAttributeIds?.length) {
      queryBuilder.andWhere(
        `
      product.id IN (
        SELECT psa.product_id
        FROM product_sustainability_attributes psa
        INNER JOIN sustainability_attributes sa ON sa.id = psa.sustainability_attribute_id
        WHERE sa.is_active = true
        AND sa.scope IN ('PRODUCT', 'BOTH')
        AND psa.sustainability_attribute_id IN (:...attributeIds)
        GROUP BY psa.product_id
        HAVING COUNT(DISTINCT psa.sustainability_attribute_id) = :attributeCount
      )
    `,
        { attributeIds: query.sustainabilityAttributeIds, attributeCount: query.sustainabilityAttributeIds.length },
      );
    }

    this.applySpecializedFilters(queryBuilder, query);

    return this.paginateProducts(queryBuilder, query, now);
  }

  private applySpecializedFilters(queryBuilder: SelectQueryBuilder<ProductEntity>, query: ProductQueryDto): void {
    if (query.minWeightG !== undefined && query.maxWeightG !== undefined && query.minWeightG > query.maxWeightG) {
      throw new InvalidRequestError('El peso mínimo no puede ser superior al peso máximo.');
    }

    if (query.minVolumeMl !== undefined && query.maxVolumeMl !== undefined && query.minVolumeMl > query.maxVolumeMl) {
      throw new InvalidRequestError('El volumen mínimo no puede ser superior al volumen máximo.');
    }

    if (query.minWeightG !== undefined || query.maxWeightG !== undefined) {
      const tables = ['food_details', 'garden_details', 'pet_details', 'craft_details'];
      const conditions = ['detail.product_id = product.id'];

      if (query.minWeightG !== undefined) {
        conditions.push('detail.weight_g >= :minWeightG');
      }

      if (query.maxWeightG !== undefined) {
        conditions.push('detail.weight_g <= :maxWeightG');
      }

      const filters = tables.map((table) => `EXISTS (SELECT 1 FROM ${table} detail WHERE ${conditions.join(' AND ')})`);

      queryBuilder.andWhere(`(${filters.join(' OR ')})`, {
        minWeightG: query.minWeightG,
        maxWeightG: query.maxWeightG,
      });
    }

    if (query.minVolumeMl !== undefined || query.maxVolumeMl !== undefined) {
      const tables = ['personal_care_details', 'home_cleaning_details', 'wellness_details'];
      const conditions = ['detail.product_id = product.id'];

      if (query.minVolumeMl !== undefined) {
        conditions.push('detail.volume_ml >= :minVolumeMl');
      }

      if (query.maxVolumeMl !== undefined) {
        conditions.push('detail.volume_ml <= :maxVolumeMl');
      }

      const filters = tables.map((table) => `EXISTS (SELECT 1 FROM ${table} detail WHERE ${conditions.join(' AND ')})`);

      queryBuilder.andWhere(`(${filters.join(' OR ')})`, {
        minVolumeMl: query.minVolumeMl,
        maxVolumeMl: query.maxVolumeMl,
      });
    }

    const variantConditions = ['variant.product_id = product.id', 'variant.is_active = true'];

    const variantParameters: Record<string, string> = {};

    if (query.productSize?.trim()) {
      variantConditions.push('LOWER(variant.size) = LOWER(:variantSize)');
      variantParameters.variantSize = query.productSize.trim();
    }

    if (query.color?.trim()) {
      variantConditions.push('LOWER(variant.color) = LOWER(:variantColor)');
      variantParameters.variantColor = query.color.trim();
    }

    if (variantConditions.length > 2) {
      queryBuilder.andWhere(
        `
        EXISTS (
          SELECT 1 FROM product_variants variant
          WHERE ${variantConditions.join(' AND ')}
        )
      `,
        variantParameters,
      );
    }

    const textFilters = [
      { field: 'skinType', column: 'skin_type', value: query.skinType, tables: ['personal_care_details'] },
      { field: 'material', column: 'name', value: query.material, tables: ['product_materials'] },
      { field: 'usageType', column: 'usage_type', value: query.usageType, tables: ['garden_details'] },
      {
        field: 'applicationSurface',
        column: 'application_surface',
        value: query.applicationSurface,
        tables: ['home_cleaning_details'],
      },
      { field: 'fragrance', column: 'fragrance', value: query.fragrance, tables: ['wellness_details'] },
      { field: 'format', column: 'format', value: query.format, tables: ['wellness_details'] },
      { field: 'petType', column: 'pet_type', value: query.petType, tables: ['pet_details'] },
    ];

    for (const filter of textFilters) {
      if (filter.value === undefined || filter.value.trim() === '') {
        continue;
      }

      const filters = filter.tables.map(
        (table) =>
          `EXISTS (SELECT 1 FROM ${table} detail WHERE detail.product_id = product.id AND detail.${filter.column} ILIKE :${filter.field})`,
      );

      queryBuilder.andWhere(`(${filters.join(' OR ')})`, { [filter.field]: `%${filter.value.trim()}%` });
    }
  }

  async findBestSellingProducts(quantity: number, categoryId?: number): Promise<BestSellingProductDto[]> {
    const now = new Date();
    const since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const sales: {
      productId: number;
      unitsSold: string;
    }[] = await this.productsRepository.query(
      `
        SELECT
            oi.product_id AS "productId",
            SUM(oi.quantity - COALESCE(returned.quantity, 0)) AS "unitsSold"
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN products p ON p.id = oi.product_id
        JOIN producers pr ON pr.id = p.producer_id
        JOIN users u ON u.id = pr.user_id
        LEFT JOIN (
            SELECT
                ri.order_item_id,
                SUM(ri.quantity) AS quantity
            FROM return_items ri
            JOIN returns r ON r.id = ri.return_id
            WHERE r.status = 'COMPLETED'
              AND r.completed_at <= $2
            GROUP BY ri.order_item_id
        ) returned ON returned.order_item_id = oi.id
        WHERE o.status = 'DELIVERED'
          AND o.delivered_at >= $1
          AND o.delivered_at <= $2
          AND p.publication_status = 'PUBLISHED'
          AND p.deleted_at IS NULL
          AND pr.deleted_at IS NULL
          AND u.is_active = true
        AND u.role = 'PRODUCER'
        AND ($4::integer IS NULL OR p.category_id = $4)
        GROUP BY oi.product_id
        HAVING SUM(oi.quantity - COALESCE(returned.quantity, 0)) > 0
        ORDER BY "unitsSold" DESC, oi.product_id ASC
        LIMIT $3
        `,
      [since, now, quantity, categoryId ?? null],
    );

    if (sales.length === 0) {
      return [];
    }

    const productIds = sales.map((sale) => Number(sale.productId));

    const products = await this.createPublicProductsQuery()
      .andWhere('product.id IN (:...productIds)', { productIds })
      .getMany();

    const summaries = await this.toSummaryDtos(products, now);

    const productMap = new Map(summaries.map((product) => [product.id, product]));

    const result: BestSellingProductDto[] = [];

    for (const sale of sales) {
      const product = productMap.get(Number(sale.productId));

      if (product) {
        result.push({
          ...product,
          unitsSold: Number(sale.unitsSold),
        });
      }
    }
    return result;
  }

  async findOne(productId: number): Promise<ProductDetailDto> {
    const product = await this.findPublicProduct(productId);
    return this.toDetailDto(product);
  }

  private async toDetailDto(product: ProductEntity, productImages?: ProductImageEntity[]): Promise<ProductDetailDto> {
    if (!isCompleteProduct(product) || !product.category) {
      throw new ResourceConflictError('El producto contiene información comercial incompleta.');
    }

    const [summary] = await this.toSummaryDtos([product], new Date());

    const images =
      productImages ??
      (await this.productImagesRepository.find({
        where: { productId: product.id },
        order: { displayOrder: 'ASC' },
      }));

    const details = await this.findSpecializedDetails(product);

    return {
      ...summary,
      description: product.description,
      categoryName: product.category.name,
      imageFileIds: images.map((image) => image.fileId),
      imageUrls: images.map((image) => imageUrl(image.fileId)),
      materials: await this.findMaterials(product.id),
      productionProcess: product.productionProcess,
      variants: await this.productVariantsService.findDtos(product),
      details,
    };
  }

  private async toManagedProductDto(product: ProductEntity): Promise<ManagedProductDto> {
    const images = await this.productImagesRepository.find({
      where: { productId: product.id },
      order: { displayOrder: 'ASC' },
    });

    const [summary] = await this.toManagedSummaryDtos([product], new Date());

    const detail = {
      ...summary,
      description: product.description,
      categoryName: product.category?.name ?? null,
      imageFileIds: images.map((image) => image.fileId),
      imageUrls: images.map((image) => imageUrl(image.fileId, true)),
      materials: await this.findMaterials(product.id),
      productionProcess: product.productionProcess,
      details: await this.findSpecializedDetails(product),
    };

    return {
      ...detail,
      publicationStatus: product.publicationStatus,
      variants: await this.productVariantsService.findDtos(product, true),
      configuredOfferPrice: product.offerPrice,
      offerStartAt: product.offerStartAt,
      offerEndAt: product.offerEndAt,
      sustainabilityAttributeIds: detail.sustainabilityAttributes.map((item) => item.id),
      images: images.map((image) => ({
        id: image.id,
        productId: image.productId,
        fileId: image.fileId,
        imageUrl: imageUrl(image.fileId, true),
        displayOrder: image.displayOrder,
        isPrimary: image.isPrimary,
      })),
    };
  }

  async findManagedProducts(producerId: number, pagination: ManagedProductQueryDto) {
    const queryBuilder = this.productsRepository
      .createQueryBuilder('product')
      .innerJoinAndSelect('product.producer', 'producer')
      .where('product.producerId = :producerId', { producerId })
      .andWhere('product.deletedAt IS NULL');

    if (pagination.publicationStatus !== undefined) {
      queryBuilder.andWhere('product.publicationStatus = :publicationStatus', {
        publicationStatus: pagination.publicationStatus,
      });
    }

    if (pagination.search?.trim()) {
      queryBuilder.andWhere(
        `(
        product.name ILIKE :search
        OR ('PRD-' || LPAD(product.id::text, GREATEST(6, LENGTH(product.id::text)), '0')) ILIKE :search
        OR EXISTS (
          SELECT 1
          FROM product_variants variant
          WHERE variant.product_id = product.id
          AND variant.sku ILIKE :search
        )
      )`,
        { search: `%${pagination.search.trim()}%` },
      );
    }

    return this.paginateProducts(queryBuilder, pagination, new Date(), true);
  }

  async addImage(producerId: number, productId: number, archivo: Express.Multer.File): Promise<ProductImageDto> {
    await this.findManagedProduct(producerId, productId);

    let storageKey: string | undefined;

    try {
      return await this.dataSource.transaction(async (manager) => {
        const product = await manager.findOne(ProductEntity, {
          where: { id: productId, producerId, deletedAt: IsNull() },
          lock: { mode: 'pessimistic_write' },
        });

        if (!product) {
          throw new ProductNotFoundError();
        }

        const images = await manager.find(ProductImageEntity, {
          where: { productId },
          order: { displayOrder: 'DESC' },
        });

        const displayOrder = images.length > 0 ? images[0].displayOrder + 1 : 1;

        const file = await this.filesService.saveImage(archivo, 'productos', manager);

        storageKey = file.storageKey;

        const image = manager.create(ProductImageEntity, {
          productId,
          fileId: file.id,
          displayOrder,
          isPrimary: images.length === 0,
        });

        const savedImage = await manager.save(image);

        return {
          id: savedImage.id,
          productId: savedImage.productId,
          fileId: savedImage.fileId,
          imageUrl: imageUrl(savedImage.fileId, true),
          displayOrder: savedImage.displayOrder,
          isPrimary: savedImage.isPrimary,
        };
      });
    } catch (error) {
      if (storageKey) {
        await this.filesService.deletePhysicalImage(storageKey);
      }

      throw error;
    }
  }

  async setPrimaryImage(producerId: number, productId: number, imageId: number): Promise<ProductImageDto> {
    await this.findManagedProduct(producerId, productId);

    return this.dataSource.transaction(async (manager) => {
      const product = await manager.findOne(ProductEntity, {
        where: { id: productId, producerId, deletedAt: IsNull() },
        lock: { mode: 'pessimistic_write' },
      });

      if (!product) {
        throw new ProductNotFoundError();
      }

      const image = await manager.findOne(ProductImageEntity, {
        where: { id: imageId, productId },
      });

      if (!image) {
        throw new ImageNotFoundError('Imagen no encontrada.');
      }

      await manager.update(ProductImageEntity, { productId, isPrimary: true }, { isPrimary: false });

      image.isPrimary = true;

      const savedImage = await manager.save(image);

      return {
        id: savedImage.id,
        productId: savedImage.productId,
        fileId: savedImage.fileId,
        imageUrl: imageUrl(savedImage.fileId, true),
        displayOrder: savedImage.displayOrder,
        isPrimary: savedImage.isPrimary,
      };
    });
  }

  async deleteImage(producerId: number, productId: number, imageId: number): Promise<void> {
    await this.findManagedProduct(producerId, productId);

    const storageKey = await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOne(ProductEntity, {
        where: { id: productId, producerId, deletedAt: IsNull() },
        lock: { mode: 'pessimistic_write' },
      });

      if (!product) {
        throw new ProductNotFoundError();
      }

      const image = await manager.findOne(ProductImageEntity, {
        where: { id: imageId, productId },
        relations: { file: true },
      });

      if (!image) {
        throw new ImageNotFoundError('Imagen no encontrada.');
      }

      const file = image.file;
      const wasPrimary = image.isPrimary;

      const usedInOrders = await manager.exists(OrderItemEntity, {
        where: { primaryImageFileId: file.id },
      });

      await manager.delete(ProductImageEntity, image.id);

      if (!usedInOrders) {
        await manager.delete(FileEntity, file.id);
      }

      if (wasPrimary) {
        const remainingImages = await manager.find(ProductImageEntity, {
          where: { productId },
          order: { displayOrder: 'ASC' },
          take: 1,
        });

        if (remainingImages.length > 0) {
          remainingImages[0].isPrimary = true;
          await manager.save(remainingImages[0]);
        }
      }

      return usedInOrders ? null : file.storageKey;
    });

    if (storageKey) {
      await this.filesService.deletePhysicalImage(storageKey);
    }
  }

  async update(producerId: number, productId: number, dto: UpdateProductDto): Promise<ManagedProductDto> {
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new InvalidRequestError('El identificador debe ser un número entero positivo.');
    }

    if (!Object.values(dto).some((value) => value !== undefined)) {
      throw new InvalidRequestError('Debe proporcionar al menos un atributo para actualizar.');
    }

    if (dto.stock !== undefined && dto.variants !== undefined) {
      throw new InvalidRequestError('Debe proporcionar stock o variantes, pero no ambos.');
    }

    await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOne(ProductEntity, {
        where: { id: productId, producerId, deletedAt: IsNull() },
        lock: { mode: 'pessimistic_write' },
      });

      if (!product) {
        throw new ProductNotFoundError();
      }

      if (dto.name !== undefined) {
        const name = dto.name.trim();

        if (!name) {
          throw new InvalidRequestError('El nombre del producto es obligatorio.');
        }

        product.name = name;
      }

      if (dto.description !== undefined) {
        const description = dto.description.trim();

        if (!description) {
          throw new InvalidRequestError('La descripción del producto es obligatoria.');
        }

        product.description = description;
      }

      if (dto.price !== undefined) {
        product.price = dto.price;
      }

      if (dto.co2Avoided !== undefined) {
        product.co2Avoided = dto.co2Avoided.toFixed(4);
      }

      if (dto.categoryId !== undefined && dto.categoryId !== product.categoryId) {
        if (product.publicationStatus !== ProductPublicationStatus.DRAFT) {
          throw new ResourceConflictError('Solo se puede cambiar la categoría de un borrador.');
        }

        const category = await manager.findOne(CategoryEntity, {
          where: { id: dto.categoryId },
        });

        if (!category) {
          throw new InvalidCategoryError('La categoría indicada no existe.');
        }

        await manager.delete(FoodDetailEntity, { productId });
        await manager.delete(PersonalCareDetailEntity, { productId });
        await manager.delete(GardenDetailEntity, { productId });
        await manager.delete(HomeCleaningDetailEntity, { productId });
        await manager.delete(WellnessDetailEntity, { productId });
        await manager.delete(PetDetailEntity, { productId });
        await manager.delete(CraftDetailEntity, { productId });

        product.categoryId = category.id;
      }

      if (dto.isFeatured !== undefined) {
        product.isFeatured = dto.isFeatured;
      }

      if (dto.publicationStatus !== undefined) {
        this.validatePublicationTransition(product.publicationStatus, dto.publicationStatus);
        product.publicationStatus = dto.publicationStatus;
      }

      if (dto.offerPrice !== undefined) {
        product.offerPrice = dto.offerPrice;
      }

      if (dto.offerStartAt !== undefined) {
        product.offerStartAt = dto.offerStartAt === null ? null : new Date(dto.offerStartAt);
      }

      if (dto.offerEndAt !== undefined) {
        product.offerEndAt = dto.offerEndAt === null ? null : new Date(dto.offerEndAt);
      }

      if (dto.variants !== undefined) {
        await this.productVariantsService.saveVariants(product, dto.variants, manager);
      } else if (dto.stock !== undefined) {
        await this.productVariantsService.saveSimpleStock(product, dto.stock, manager);
      }

      const variants = await this.productVariantsService.findAll(product.id, true, manager);

      this.productVariantsService.validateActiveVariants(product, variants);

      this.validateOffer(product);
      this.validatePublicationRequirements(product);

      product.updatedAt = new Date();

      if (dto.productionProcess !== undefined) {
        product.productionProcess = dto.productionProcess?.trim() ?? null;
      }

      await manager.save(ProductEntity, product);

      if (dto.materials !== undefined) {
        await this.saveMaterials(product.id, dto.materials, manager);
      }

      if (dto.details !== undefined) {
        if (product.categoryId === null) {
          throw new InvalidRequestError(
            'Debe seleccionar una categoría antes de proporcionar atributos especializados.',
          );
        }

        const category = await manager.findOne(CategoryEntity, {
          where: { id: product.categoryId },
        });

        if (!category) {
          throw new InvalidCategoryError('La categoría indicada no existe.');
        }

        await this.saveSpecializedDetails(product.id, category.name, dto.details, manager);
      }

      if (dto.sustainabilityAttributeIds !== undefined) {
        await this.saveSustainabilityAttributes(product.id, dto.sustainabilityAttributeIds, manager);
      }
    });

    void this.stockNotificationDeliveryService.processPending([productId]);

    return this.findManagedProduct(producerId, productId);
  }

  async remove(producerId: number, productId: number): Promise<void> {
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new InvalidRequestError('El identificador debe ser un número entero positivo.');
    }

    await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOne(ProductEntity, {
        where: { id: productId, producerId, deletedAt: IsNull() },
        lock: { mode: 'pessimistic_write' },
      });

      if (!product) {
        throw new ProductNotFoundError();
      }

      product.deletedAt = new Date();
      product.updatedAt = product.deletedAt;

      await manager.save(ProductEntity, product);
    });
  }

  private requireCompleteProduct(product: ProductEntity) {
    if (!isCompleteProduct(product)) {
      throw new ResourceConflictError('Debe completar los campos obligatorios del producto.');
    }

    return product;
  }

  private validatePublicationRequirements(product: ProductEntity): void {
    if (product.publicationStatus !== ProductPublicationStatus.DRAFT) {
      this.requireCompleteProduct(product);
    }
  }

  private validatePublicationTransition(current: ProductPublicationStatus, next: ProductPublicationStatus): void {
    if (current === next) {
      return;
    }

    const transitions: Record<ProductPublicationStatus, ProductPublicationStatus[]> = {
      [ProductPublicationStatus.DRAFT]: [ProductPublicationStatus.PUBLISHED],
      [ProductPublicationStatus.PUBLISHED]: [ProductPublicationStatus.UNPUBLISHED, ProductPublicationStatus.ARCHIVED],
      [ProductPublicationStatus.UNPUBLISHED]: [ProductPublicationStatus.PUBLISHED, ProductPublicationStatus.ARCHIVED],
      [ProductPublicationStatus.ARCHIVED]: [ProductPublicationStatus.UNPUBLISHED, ProductPublicationStatus.PUBLISHED],
    };

    if (!transitions[current].includes(next)) {
      throw new ResourceConflictError('La transición de estado de publicación no está permitida.');
    }
  }

  private validateOffer(product: ProductEntity): void {
    const { price, offerPrice, offerStartAt, offerEndAt } = product;

    if (offerPrice === null && offerStartAt === null && offerEndAt === null) {
      return;
    }

    if (offerPrice === null || offerStartAt === null || offerEndAt === null) {
      throw new InvalidProductError('La oferta debe incluir precio, fecha de inicio y fecha de término.');
    }

    if (price === null || offerPrice <= 0 || offerPrice >= price) {
      throw new InvalidProductError('El precio de oferta debe ser mayor que cero y menor que el precio normal.');
    }

    if (offerEndAt <= offerStartAt) {
      throw new InvalidProductError('La fecha de término de la oferta debe ser posterior a la fecha de inicio.');
    }
  }

  private validateSpecializedDetails(categoryName: string, details: ProductSpecializedDetailsDto): void {
    const allowedFields: Record<string, string[]> = {
      Alimentos: ['weightG', 'ingredients', 'allergens', 'expirationDate'],
      'Cuidado Personal': ['volumeMl', 'ingredients', 'skinType'],
      'Huerto y Jardinería': ['heightCm', 'widthCm', 'depthCm', 'weightG', 'usageType'],
      'Limpieza del Hogar': ['volumeMl', 'composition', 'applicationSurface'],
      'Aromas y Bienestar': ['fragrance', 'volumeMl', 'durationHours', 'format'],
      'Ropa y Accesorios': [],
      Mascotas: ['petType', 'weightG'],
      'Decoración y Artesanías': ['heightCm', 'widthCm', 'depthCm', 'weightG'],
    };

    const categoryFields = allowedFields[categoryName];

    if (!categoryFields) {
      throw new InvalidProductError('La categoría no admite atributos especializados.');
    }

    for (const [field, value] of Object.entries(details)) {
      if (value !== undefined && !categoryFields.includes(field)) {
        throw new InvalidProductError(`El atributo ${field} no corresponde a la categoría ${categoryName}.`);
      }
    }
  }

  private async saveSpecializedDetails(
    productId: number,
    categoryName: string,
    details: ProductSpecializedDetailsDto,
    manager: EntityManager,
  ): Promise<void> {
    this.validateSpecializedDetails(categoryName, details);

    switch (categoryName) {
      case 'Alimentos':
        await manager.save(FoodDetailEntity, {
          productId,
          weightG: details.weightG == null ? details.weightG : String(details.weightG),
          ingredients: details.ingredients,
          allergens: details.allergens,
          expirationDate: details.expirationDate,
        });
        break;

      case 'Cuidado Personal':
        await manager.save(PersonalCareDetailEntity, {
          productId,
          volumeMl: details.volumeMl == null ? details.volumeMl : String(details.volumeMl),
          ingredients: details.ingredients,
          skinType: details.skinType,
        });
        break;

      case 'Huerto y Jardinería':
        await manager.save(GardenDetailEntity, {
          productId,
          heightCm: details.heightCm == null ? details.heightCm : String(details.heightCm),
          widthCm: details.widthCm == null ? details.widthCm : String(details.widthCm),
          depthCm: details.depthCm == null ? details.depthCm : String(details.depthCm),
          weightG: details.weightG == null ? details.weightG : String(details.weightG),
          usageType: details.usageType,
        });
        break;

      case 'Limpieza del Hogar':
        await manager.save(HomeCleaningDetailEntity, {
          productId,
          volumeMl: details.volumeMl == null ? details.volumeMl : String(details.volumeMl),
          composition: details.composition,
          applicationSurface: details.applicationSurface,
        });
        break;

      case 'Aromas y Bienestar':
        await manager.save(WellnessDetailEntity, {
          productId,
          fragrance: details.fragrance,
          volumeMl: details.volumeMl == null ? details.volumeMl : String(details.volumeMl),
          durationHours: details.durationHours == null ? details.durationHours : String(details.durationHours),
          format: details.format,
        });
        break;

      case 'Ropa y Accesorios':
        break;

      case 'Mascotas':
        await manager.save(PetDetailEntity, {
          productId,
          petType: details.petType,
          weightG: details.weightG == null ? details.weightG : String(details.weightG),
        });
        break;

      case 'Decoración y Artesanías':
        await manager.save(CraftDetailEntity, {
          productId,
          heightCm: details.heightCm == null ? details.heightCm : String(details.heightCm),
          widthCm: details.widthCm == null ? details.widthCm : String(details.widthCm),
          depthCm: details.depthCm == null ? details.depthCm : String(details.depthCm),
          weightG: details.weightG == null ? details.weightG : String(details.weightG),
        });
        break;
    }
  }

  private async validateSustainabilityAttributes(attributeIds: number[], manager: EntityManager): Promise<void> {
    if (attributeIds.length === 0) {
      return;
    }

    const attributes = await manager.find(SustainabilityAttributeEntity, {
      where: {
        id: In(attributeIds),
        isActive: true,
        scope: In([SustainabilityScope.PRODUCT, SustainabilityScope.BOTH]),
      },
    });

    if (attributes.length !== attributeIds.length) {
      throw new InvalidProductError('Uno o más atributos de sustentabilidad no existen o están inactivos.');
    }
  }

  private async saveSustainabilityAttributes(
    productId: number,
    attributeIds: number[],
    manager: EntityManager,
  ): Promise<void> {
    await this.validateSustainabilityAttributes(attributeIds, manager);

    await manager.delete(ProductSustainabilityAttributeEntity, { productId });

    for (const attributeId of attributeIds) {
      await manager.save(ProductSustainabilityAttributeEntity, {
        productId,
        sustainabilityAttributeId: attributeId,
      });
    }
  }

  async create(producerId: number, dto: CreateProductDto): Promise<ManagedProductDto> {
    if (dto.stock !== undefined && dto.variants !== undefined) {
      throw new InvalidRequestError('Debe proporcionar stock o variantes, pero no ambos.');
    }

    const publicationStatus = dto.publicationStatus ?? ProductPublicationStatus.PUBLISHED;

    if (![ProductPublicationStatus.DRAFT, ProductPublicationStatus.PUBLISHED].includes(publicationStatus)) {
      throw new InvalidRequestError('Un producto nuevo solo puede crearse como borrador o publicado.');
    }

    const name = dto.name?.trim() ?? null;
    const description = dto.description?.trim() ?? null;

    if (name === '' || description === '') {
      throw new InvalidRequestError('El nombre y la descripción no pueden estar vacíos.');
    }

    const productId = await this.dataSource.transaction(async (manager) => {
      const category =
        dto.categoryId === undefined
          ? null
          : await manager.findOne(CategoryEntity, {
              where: { id: dto.categoryId },
            });

      if (dto.categoryId !== undefined && !category) {
        throw new InvalidCategoryError('La categoría indicada no existe.');
      }

      if (!category && dto.details !== undefined) {
        throw new InvalidRequestError('Debe seleccionar una categoría antes de proporcionar atributos especializados.');
      }

      const details = dto.details ?? {};
      const now = new Date();

      if (category) {
        this.validateSpecializedDetails(category.name, details);
      }

      const product = manager.create(ProductEntity, {
        producerId,
        categoryId: category?.id ?? null,
        name,
        description,
        price: dto.price ?? null,
        co2Avoided: dto.co2Avoided?.toFixed(4) ?? null,
        productionProcess: dto.productionProcess?.trim() ?? null,
        isFeatured: dto.isFeatured ?? false,
        publicationStatus,
        deletedAt: null,
        offerPrice: null,
        offerStartAt: null,
        offerEndAt: null,
        createdAt: now,
        updatedAt: now,
      });

      this.validatePublicationRequirements(product);

      await manager.save(ProductEntity, product);

      if (dto.variants !== undefined) {
        await this.productVariantsService.saveVariants(product, dto.variants, manager);
      } else if (dto.stock !== undefined) {
        await this.productVariantsService.saveSimpleStock(product, dto.stock, manager);
      }

      const variants = await this.productVariantsService.findAll(product.id, true, manager);

      this.productVariantsService.validateActiveVariants(product, variants);

      if (category) {
        await this.saveSpecializedDetails(product.id, category.name, details, manager);
      }

      await this.saveSustainabilityAttributes(product.id, dto.sustainabilityAttributeIds ?? [], manager);
      await this.saveMaterials(product.id, dto.materials ?? [], manager);

      return product.id;
    });

    return this.findManagedProduct(producerId, productId);
  }

  async findManagedProduct(producerId: number, productId: number): Promise<ManagedProductDto> {
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new InvalidRequestError('El identificador debe ser un número entero positivo.');
    }

    const product = await this.productsRepository.findOne({
      where: { id: productId, producerId, deletedAt: IsNull() },
      relations: {
        producer: true,
        category: true,
      },
    });

    if (!product) {
      throw new ProductNotFoundError();
    }

    return this.toManagedProductDto(product);
  }

  async findSustainabilityAttributes(): Promise<SustainabilityAttributeGroupDto[]> {
    const attributes = await this.sustainabilityAttributesRepository.find({
      where: {
        isActive: true,
        scope: In([SustainabilityScope.PRODUCT, SustainabilityScope.BOTH]),
      },
      order: { id: 'ASC' },
    });

    const groups = [
      { classification: SustainabilityClassification.ENVIRONMENTAL, name: 'Ambientales' },
      { classification: SustainabilityClassification.COMPOSITION, name: 'Composición' },
      { classification: SustainabilityClassification.ETHICAL, name: 'Éticos' },
    ];

    return groups.map((group) => ({
      ...group,
      attributes: attributes
        .filter((item) => item.classification === group.classification)
        .map((item) => this.toSustainabilityAttributeDto(item)),
    }));
  }

  private toSustainabilityAttributeDto(attribute: SustainabilityAttributeEntity): SustainabilityAttributeDto {
    return {
      id: attribute.id,
      name: attribute.name,
      description: attribute.description,
      classification: attribute.classification,
    };
  }

  async findMaterials(productId: number, manager: EntityManager = this.dataSource.manager): Promise<string[]> {
    const materials = await this.findMaterialsByProducts([productId], manager);
    return materials.get(productId) ?? [];
  }

  async findMaterialsByProducts(
    productIds: number[],
    manager: EntityManager = this.dataSource.manager,
  ): Promise<Map<number, string[]>> {
    const ids = [...new Set(productIds)];
    const result = new Map<number, string[]>(ids.map((id) => [id, []]));
    if (ids.length === 0) return result;

    const materials = await manager.getRepository(ProductMaterialEntity).find({
      where: { productId: In(ids) },
      order: { productId: 'ASC', displayOrder: 'ASC' },
    });

    for (const material of materials) {
      result.get(material.productId)?.push(material.name);
    }
    return result;
  }

  private async saveMaterials(productId: number, materials: string[], manager: EntityManager): Promise<void> {
    const names = materials.map((material) => material.trim().normalize('NFC'));
    const normalizedNames = names.map((name) => name.toLowerCase());

    if (names.some((name) => !name)) {
      throw new InvalidRequestError('Los materiales no pueden estar vacíos.');
    }

    if (new Set(normalizedNames).size !== names.length) {
      throw new InvalidRequestError('Los materiales no pueden estar duplicados.');
    }

    await manager.delete(ProductMaterialEntity, { productId });

    if (names.length > 0) {
      await manager.save(
        ProductMaterialEntity,
        names.map((name, index) => ({
          productId,
          name,
          displayOrder: index + 1,
        })),
      );
    }
  }

  async findGreenFootprint(productId: number): Promise<ProductGreenFootprintDto> {
    const product = await this.findPublicProduct(productId);

    const attributes = await this.sustainabilityRepository.find({
      where: { productId },
      relations: { sustainabilityAttribute: true },
      order: { sustainabilityAttributeId: 'ASC' },
    });

    return {
      productId: product.id,
      co2Avoided: Number(product.co2Avoided),
      greenPoints: this.calculateGreenPoints(this.requireCompleteProduct(product).co2Avoided),
      materials: await this.findMaterials(product.id),
      productionProcess: product.productionProcess,
      sustainabilityAttributes: attributes
        .filter(
          (item) =>
            item.sustainabilityAttribute.isActive &&
            [SustainabilityScope.PRODUCT, SustainabilityScope.BOTH].includes(item.sustainabilityAttribute.scope),
        )
        .map((item) => this.toSustainabilityAttributeDto(item.sustainabilityAttribute)),
    };
  }

  async findReviews(productId: number, pagination: PaginationDto) {
    await this.findPublicProduct(productId);

    const { page, size, sortBy, sortDirection } = pagination;

    const queryBuilder = this.reviewsRepository
      .createQueryBuilder('review')
      .innerJoin('review.customer', 'customer')
      .innerJoin('customer.user', 'user')
      .where('review.productId = :productId', { productId });

    const totalElements = await queryBuilder.getCount();

    queryBuilder
      .select('review.id', 'id')
      .addSelect('user.firstName', 'author')
      .addSelect('review.comment', 'comment')
      .addSelect('review.rating', 'rating')
      .addSelect('review.createdAt', 'createdAt')
      .orderBy(`review.${sortBy}`, sortDirection);

    if (sortBy !== 'id') {
      queryBuilder.addOrderBy('review.id', 'ASC');
    }

    const content: ProductReviewDto[] = await queryBuilder
      .offset(page * size)
      .limit(size)
      .getRawMany();

    return toPage(content, totalElements, { page, size, sortBy, sortDirection });
  }

  async findRelatedProducts(productId: number, quantity: number): Promise<ProductSummaryDto[]> {
    const product = await this.findPublicProduct(productId);

    const relatedProducts = await this.createPublicProductsQuery()
      .andWhere('product.categoryId = :categoryId', {
        categoryId: product.categoryId,
      })
      .andWhere('product.id <> :productId', { productId })
      .orderBy('product.id', 'ASC')
      .limit(quantity)
      .getMany();

    return this.toSummaryDtos(relatedProducts, new Date());
  }

  async findProductsByProducer(producerId: number, pagination: ProducerProductsQueryDto) {
    const queryBuilder = this.createPublicProductsQuery().andWhere('product.producerId = :producerId', { producerId });

    if (pagination.featured !== undefined) {
      queryBuilder.andWhere('product.isFeatured = :featured', { featured: pagination.featured });
    }

    return this.paginateProducts(queryBuilder, pagination, new Date());
  }

  async findFavoriteProduct(productId: number): Promise<FavoriteProductDto> {
    const product = await this.findPublicProduct(productId);
    const [summary] = await this.toSummaryDtos([product], new Date());

    return summary;
  }

  async findFavoriteProducts(customerId: number): Promise<FavoriteProductDto[]> {
    const products = await this.createPublicProductsQuery()
      .innerJoin(FavoriteEntity, 'favorite', 'favorite.productId = product.id')
      .andWhere('favorite.customerId = :customerId', { customerId })
      .orderBy('favorite.createdAt', 'DESC')
      .addOrderBy('favorite.productId', 'ASC')
      .getMany();

    return this.toSummaryDtos(products, new Date());
  }

  private createPublicProductsQuery(): SelectQueryBuilder<ProductEntity> {
    return this.productsRepository
      .createQueryBuilder('product')
      .innerJoinAndSelect('product.producer', 'producer')
      .innerJoin('producer.user', 'user')
      .where('product.publicationStatus = :status', { status: ProductPublicationStatus.PUBLISHED })
      .andWhere('product.deletedAt IS NULL')
      .andWhere('producer.deletedAt IS NULL')
      .andWhere('user.isActive = :userActive', { userActive: true })
      .andWhere('user.role = :role', { role: UserRole.PRODUCER });
  }

  private paginateProducts(
    queryBuilder: SelectQueryBuilder<ProductEntity>,
    pagination: PaginationDto,
    now: Date,
    managed?: false,
  ): Promise<ProductPageDto>;
  private paginateProducts(
    queryBuilder: SelectQueryBuilder<ProductEntity>,
    pagination: PaginationDto,
    now: Date,
    managed: true,
  ): Promise<ManagedProductPageDto>;
  private async paginateProducts(
    queryBuilder: SelectQueryBuilder<ProductEntity>,
    pagination: PaginationDto,
    now: Date,
    managed: boolean = false,
  ): Promise<ProductPageDto | ManagedProductPageDto> {
    const { page, size, sortBy, sortDirection } = pagination;

    const totalElements = await queryBuilder.getCount();

    if (sortBy === 'finalPrice') {
      queryBuilder
        .addSelect(
          `CASE
                    WHEN product.offer_price IS NOT NULL
                    AND product.offer_start_at <= :now
                    AND product.offer_end_at > :now
                    THEN product.offer_price
                    ELSE product.price
                END`,
          'effective_price',
        )
        .setParameter('now', now)
        .orderBy('effective_price', sortDirection);
    } else if (sortBy === 'stock') {
      queryBuilder
        .addSelect(this.productVariantsService.stockExpression(), 'calculated_stock')
        .orderBy('calculated_stock', sortDirection);
    } else {
      queryBuilder.orderBy(`product.${sortBy}`, sortDirection);
    }

    if (sortBy !== 'id') {
      queryBuilder.addOrderBy('product.id', 'ASC');
    }

    const products = await queryBuilder
      .offset(page * size)
      .limit(size)
      .getMany();

    if (managed) {
      return toPage(await this.toManagedSummaryDtos(products, now), totalElements, pagination);
    }

    return toPage(await this.toSummaryDtos(products, now), totalElements, pagination);
  }

  async findPublicProduct(productId: number): Promise<ProductEntity> {
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new InvalidRequestError('El identificador debe ser un número entero positivo.');
    }
    const product = await this.createPublicProductsQuery()
      .innerJoinAndSelect('product.category', 'category')
      .andWhere('product.id = :productId', { productId })
      .getOne();

    if (!product) {
      throw new ProductNotFoundError();
    }

    return product;
  }

  getActiveOfferPrice(product: ProductEntity, now: Date): number | null {
    if (
      product.offerPrice !== null &&
      product.offerStartAt !== null &&
      product.offerEndAt !== null &&
      product.offerStartAt <= now &&
      now < product.offerEndAt
    ) {
      return product.offerPrice;
    }

    return null;
  }

  calculateGreenPoints(co2Avoided: string): number {
    const value = Math.round(Number(co2Avoided) * 10000);
    return Math.floor(value / 100);
  }

  private async toSummaryDtos(products: ProductEntity[], now: Date): Promise<ProductSummaryDto[]> {
    const summaries = await this.toManagedSummaryDtos(products, now);

    return summaries.map((summary, index) =>
      ProductMapper.toSummaryDto(
        products[index],
        summary.offerPrice,
        summary.greenPoints,
        summary.rating,
        summary.reviewCount,
        summary.primaryImageFileId,
        summary.sustainabilityAttributes,
      ),
    );
  }

  private async toManagedSummaryDtos(products: ProductEntity[], now: Date): Promise<ManagedProductSummaryDto[]> {
    if (products.length === 0) {
      return [];
    }

    await this.productVariantsService.populateStock(products);

    const productIds = products.map((product) => product.id);

    const reviews = await this.reviewsRepository
      .createQueryBuilder('review')
      .select('review.productId', 'productId')
      .addSelect('AVG(review.rating)', 'rating')
      .addSelect('COUNT(review.id)', 'reviewCount')
      .where('review.productId IN (:...productIds)', { productIds })
      .groupBy('review.productId')
      .getRawMany<{
        productId: number;
        rating: string;
        reviewCount: string;
      }>();

    const images = await this.productImagesRepository.find({
      where: {
        productId: In(productIds),
        isPrimary: true,
      },
    });

    const attributes = await this.sustainabilityRepository.find({
      where: { productId: In(productIds) },
      relations: { sustainabilityAttribute: true },
      order: { sustainabilityAttributeId: 'ASC' },
    });

    const attributesMap = new Map<number, SustainabilityAttributeDto[]>();

    for (const item of attributes) {
      if (
        !item.sustainabilityAttribute.isActive ||
        ![SustainabilityScope.PRODUCT, SustainabilityScope.BOTH].includes(item.sustainabilityAttribute.scope)
      ) {
        continue;
      }

      const values = attributesMap.get(item.productId) ?? [];
      values.push(this.toSustainabilityAttributeDto(item.sustainabilityAttribute));
      attributesMap.set(item.productId, values);
    }

    const reviewMap = new Map(reviews.map((review) => [Number(review.productId), review]));

    const imageMap = new Map(images.map((image) => [image.productId, image.fileId]));

    return products.map((product) => {
      const review = reviewMap.get(product.id);

      const rating = review ? Number(Number(review.rating).toFixed(2)) : null;

      const reviewCount = review ? Number(review.reviewCount) : 0;

      return ProductMapper.toManagedSummaryDto(
        product,
        this.getActiveOfferPrice(product, now),
        product.co2Avoided === null ? null : this.calculateGreenPoints(product.co2Avoided),
        rating,
        reviewCount,
        imageMap.get(product.id) ?? null,
        attributesMap.get(product.id) ?? [],
      );
    });
  }

  async findSpecializedDetails(
    product: ProductEntity,
    manager?: EntityManager,
  ): Promise<Record<string, string | number | null> | null> {
    const details = await this.findSpecializedDetailsByProducts([product], manager);
    return details.get(product.id) ?? null;
  }

  async findSpecializedDetailsByProducts(
    products: ProductEntity[],
    manager?: EntityManager,
  ): Promise<Map<number, Record<string, string | number | null> | null>> {
    const result = new Map<number, Record<string, string | number | null> | null>(
      products.map((product) => [product.id, null]),
    );
    const idsByCategory = new Map<string, number[]>();

    for (const product of products) {
      const category = product.category?.name;
      if (!category) continue;
      const ids = idsByCategory.get(category) ?? [];
      ids.push(product.id);
      idsByCategory.set(category, ids);
    }

    for (const [category, ids] of idsByCategory) {
      const productIds = [...new Set(ids)];
      switch (category) {
        case 'Alimentos': {
          const repository = manager ? manager.getRepository(FoodDetailEntity) : this.foodDetailsRepository;
          const details = await repository.find({ where: { productId: In(productIds) } });
          for (const detail of details) {
            result.set(detail.productId, {
              weightG: this.toNumber(detail.weightG),
              ingredients: detail.ingredients,
              allergens: detail.allergens,
              expirationDate: detail.expirationDate,
            });
          }
          break;
        }
        case 'Cuidado Personal': {
          const repository = manager
            ? manager.getRepository(PersonalCareDetailEntity)
            : this.personalCareDetailsRepository;
          const details = await repository.find({ where: { productId: In(productIds) } });
          for (const detail of details) {
            result.set(detail.productId, {
              volumeMl: this.toNumber(detail.volumeMl),
              ingredients: detail.ingredients,
              skinType: detail.skinType,
            });
          }
          break;
        }
        case 'Huerto y Jardinería': {
          const repository = manager ? manager.getRepository(GardenDetailEntity) : this.gardenDetailsRepository;
          const details = await repository.find({ where: { productId: In(productIds) } });
          for (const detail of details) {
            result.set(detail.productId, {
              heightCm: this.toNumber(detail.heightCm),
              widthCm: this.toNumber(detail.widthCm),
              depthCm: this.toNumber(detail.depthCm),
              weightG: this.toNumber(detail.weightG),
              usageType: detail.usageType,
            });
          }
          break;
        }
        case 'Limpieza del Hogar': {
          const repository = manager
            ? manager.getRepository(HomeCleaningDetailEntity)
            : this.homeCleaningDetailsRepository;
          const details = await repository.find({ where: { productId: In(productIds) } });
          for (const detail of details) {
            result.set(detail.productId, {
              volumeMl: this.toNumber(detail.volumeMl),
              composition: detail.composition,
              applicationSurface: detail.applicationSurface,
            });
          }
          break;
        }
        case 'Aromas y Bienestar': {
          const repository = manager ? manager.getRepository(WellnessDetailEntity) : this.wellnessDetailsRepository;
          const details = await repository.find({ where: { productId: In(productIds) } });
          for (const detail of details) {
            result.set(detail.productId, {
              fragrance: detail.fragrance,
              volumeMl: this.toNumber(detail.volumeMl),
              durationHours: this.toNumber(detail.durationHours),
              format: detail.format,
            });
          }
          break;
        }
        case 'Mascotas': {
          const repository = manager ? manager.getRepository(PetDetailEntity) : this.petDetailsRepository;
          const details = await repository.find({ where: { productId: In(productIds) } });
          for (const detail of details) {
            result.set(detail.productId, {
              petType: detail.petType,
              weightG: this.toNumber(detail.weightG),
            });
          }
          break;
        }
        case 'Decoración y Artesanías': {
          const repository = manager ? manager.getRepository(CraftDetailEntity) : this.craftDetailsRepository;
          const details = await repository.find({ where: { productId: In(productIds) } });
          for (const detail of details) {
            result.set(detail.productId, {
              heightCm: this.toNumber(detail.heightCm),
              widthCm: this.toNumber(detail.widthCm),
              depthCm: this.toNumber(detail.depthCm),
              weightG: this.toNumber(detail.weightG),
            });
          }
          break;
        }
      }
    }

    return result;
  }
  private toNumber(value: string | null): number | null {
    return value === null ? null : Number(value);
  }
}
