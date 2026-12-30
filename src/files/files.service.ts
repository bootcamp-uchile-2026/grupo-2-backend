import { MAX_IMAGE_SIZE } from '../common/decorators/image-upload.decorator';
import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException, StreamableFile } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository, LessThanOrEqual } from 'typeorm';
import { FileEntity } from '../models/file.entity';
import { ImagesStorage } from './images.storage';
import { FileResponseDto } from '../dto/file-response.dto';
import { UserEntity, UserRole } from '../models/user.entity';
import { ArticleEntity, ArticleStatus } from '../models/article.entity';
import { ProductEntity, ProductPublicationStatus } from '../models/product.entity';

@Injectable()
export class FilesService {

    private readonly logger = new Logger(FilesService.name);

    constructor(
        private readonly imagesStorage: ImagesStorage,

        @InjectRepository(FileEntity)
        private readonly fileRepository: Repository<FileEntity>,

        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,

        @InjectRepository(ArticleEntity)
        private readonly articleRepository: Repository<ArticleEntity>,

        @InjectRepository(ProductEntity)
        private readonly productRepository: Repository<ProductEntity>,
    ) { }

    validateImage(archivo: Express.Multer.File): void {

        if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.mimetype)) {
            throw new BadRequestException('Formato de imagen no permitido.');
        }

        if (archivo.size <= 0 || archivo.size > MAX_IMAGE_SIZE || archivo.originalname.length > 255) {
            throw new BadRequestException('Tamaño o nombre de archivo inválido.');
        }
    }

    async findPublicFile(fileId: string): Promise<FileResponseDto> {
        const file = await this.findExistingFile(fileId);
        await this.validatePublicImage(file);

        return {
            id: file.id,
            url: `/files/${file.id}/content`,
            mimeType: file.mimeType,
        };
    }

    private async validatePublicImage(file: FileEntity): Promise<void> {
        const domain = file.storageKey.split('/')[0];

        switch (domain) {
            case 'productos':
                return this.validatePublishedProductImage(file.id);
            case 'articulos':
                return this.validatePublishedCover(file.id);
            case 'perfiles':
                return this.validatePublicProducerProfile(file.id);
            case 'logos':
            case 'banners':
                return this.validateProducerImage(file.id, domain);
            case 'categorias': {
                const exists = await this.fileRepository.manager
                    .createQueryBuilder()
                    .select('1')
                    .from('categories', 'category')
                    .where('category.image_file_id = :fileId', { fileId: file.id })
                    .getExists();

                if (exists) return;
                break;
            }
        }

        throw new NotFoundException('Imagen no encontrada.');
    }

    private async validateProducerImage(fileId: string, domain: 'logos' | 'banners'): Promise<void> {
        const column = domain === 'logos' ? 'logo_file_id' : 'banner_file_id';

        const exists = await this.userRepository
            .createQueryBuilder('user')
            .innerJoin('producers', 'producer', 'producer.user_id = user.id')
            .where(`producer.${column} = :fileId`, { fileId })
            .andWhere('user.isActive = true')
            .andWhere('user.role = :role', { role: UserRole.PRODUCER })
            .andWhere('producer.deleted_at IS NULL')
            .getExists();

        if (!exists) {
            throw new NotFoundException('Imagen no encontrada.');
        }
    }

    private async validatePublicProducerProfile(fileId: string): Promise<void> {
        const exists = await this.userRepository
            .createQueryBuilder('user')
            .innerJoin('producers', 'producer', 'producer.user_id = user.id')
            .where('user.profileFileId = :fileId', { fileId })
            .andWhere('user.role = :role', { role: UserRole.PRODUCER })
            .andWhere('user.isActive = true')
            .andWhere('producer.deleted_at IS NULL')
            .getExists();

        if (!exists) {
            throw new NotFoundException('Imagen no encontrada.');
        }
    }

    private async findExistingFile(fileId: string): Promise<FileEntity> {

        const file = await this.fileRepository.findOne({
            where: { id: fileId },
        });

        if (!file || !await this.imagesStorage.existsImage(file.storageKey)) {
            throw new NotFoundException('Imagen no encontrada.');
        }

        return file;
    }

    private async validatePublishedProductImage(fileId: string): Promise<void> {

        const product = await this.productRepository
            .createQueryBuilder('product')
            .innerJoin('product_images', 'image', 'image.product_id = product.id')
            .innerJoin('product.producer', 'producer')
            .innerJoin('producer.user', 'user')
            .where('image.file_id = :fileId', { fileId })
            .andWhere('product.publicationStatus = :status', { status: ProductPublicationStatus.PUBLISHED })
            .andWhere('product.deletedAt IS NULL')
            .andWhere('user.isActive = true')
            .andWhere('producer.deleted_at IS NULL')
            .andWhere('user.role = :role', { role: UserRole.PRODUCER })
            .getOne();

        if (!product) {
            throw new NotFoundException('Imagen no encontrada.');
        }
    }

    private async validateOwnedProductImage(fileId: string, userId: number): Promise<void> {

        const product = await this.productRepository
            .createQueryBuilder('product')
            .innerJoin('product_images', 'image', 'image.product_id = product.id')
            .innerJoin('product.producer', 'producer')
            .innerJoin('producer.user', 'user')
            .where('image.file_id = :fileId', { fileId })
            .andWhere('user.id = :userId', { userId })
            .andWhere('user.isActive = true')
            .andWhere('producer.deleted_at IS NULL')
            .andWhere('user.role = :role', { role: UserRole.PRODUCER })
            .andWhere('product.deletedAt IS NULL')
            .getOne();

        if (!product) {
            throw new NotFoundException('Imagen no encontrada.');
        }
    }

    private async hasOrderImageAccess(fileId: string, userId: number, role: UserRole): Promise<boolean> {

        const query = this.fileRepository.manager
            .createQueryBuilder()
            .select('1')
            .from('order_items', 'item')
            .innerJoin('orders', 'o', 'o.id = item.order_id')
            .where('item.primary_image_file_id = :fileId', { fileId });

        if (role === UserRole.CUSTOMER) {
            query.innerJoin('customers', 'customer', 'customer.id = o.customer_id')
                .andWhere('customer.user_id = :userId', { userId });
        } else if (role === UserRole.PRODUCER) {
            query.innerJoin('products', 'product', 'product.id = item.product_id')
                .innerJoin('producers', 'producer', 'producer.id = product.producer_id')
                .andWhere('producer.user_id = :userId', { userId });
        } else if (role !== UserRole.ADMIN) {
            return false;
        }

        return query.getExists();
    }

    private async hasReportImageAccess(fileId: string, userId: number, role: UserRole): Promise<boolean> {

        const query = this.fileRepository.manager
            .createQueryBuilder()
            .select('1')
            .from('order_reports', 'report')
            .innerJoin('orders', 'o', 'o.id = report.order_id')
            .where('report.evidence_file_id = :fileId', { fileId });

        if (role === UserRole.CUSTOMER) {
            query.innerJoin('customers', 'customer', 'customer.id = o.customer_id')
                .andWhere('customer.user_id = :userId', { userId });
        } else if (role !== UserRole.ADMIN) {
            return false;
        }

        return query.getExists();
    }

    private async validatePublishedCover(fileId: string): Promise<void> {

        const article = await this.articleRepository.findOne({
            where: {
                coverFileId: fileId,
                status: ArticleStatus.PUBLISHED,
                publishedAt: LessThanOrEqual(new Date()),
            },
        });

        if (!article) {
            throw new NotFoundException('Imagen no encontrada.');
        }
    }

    async readPublicContent(fileId: string) {

        const file = await this.findExistingFile(fileId);

        await this.validatePublicImage(file);

        return {
            content: await this.imagesStorage.readImage(file.storageKey),
            mimeType: file.mimeType,
        };
    }

    async readPrivateContent(fileId: string, userId: number, role: UserRole) {

        const file = await this.findExistingFile(fileId);
        const domain = file.storageKey.split('/')[0];

        if (domain === 'perfiles') {

            const query = this.userRepository
                .createQueryBuilder('user')
                .where('user.profileFileId = :fileId', { fileId });

            if (role !== UserRole.ADMIN) {
                query.andWhere('user.id = :userId', { userId })
                    .andWhere('user.isActive = true');
            }

            const user = await query.getOne();

            if (!user) {
                throw new NotFoundException('Imagen no encontrada.');
            }

        } else if (domain === 'logos' || domain === 'banners') {
            const column = domain === 'logos' ? 'logo_file_id' : 'banner_file_id';

            const query = this.userRepository
                .createQueryBuilder('user')
                .innerJoin('producers', 'producer', 'producer.user_id = user.id')
                .where(`producer.${column} = :fileId`, { fileId })
                .andWhere('producer.deleted_at IS NULL');

            if (role !== UserRole.ADMIN) {
                query.andWhere('user.id = :userId', { userId })
                    .andWhere('user.isActive = true')
                    .andWhere('user.role = :role', { role: UserRole.PRODUCER });
            }

            if (!await query.getExists()) {
                throw new NotFoundException('Imagen no encontrada.');
            }

        } else if (domain === 'productos') {

            const hasOrderAccess = await this.hasOrderImageAccess(file.id, userId, role);

            if (!hasOrderAccess) {
                if (role !== UserRole.PRODUCER) {
                    throw new NotFoundException('Imagen no encontrada.');
                }

                await this.validateOwnedProductImage(file.id, userId);
            }

        } else if (domain === 'reportes') {

            if (!await this.hasReportImageAccess(file.id, userId, role)) {
                throw new NotFoundException('Imagen no encontrada.');
            }

        } else if (domain === 'articulos' && role === UserRole.ADMIN) {

            const article = await this.articleRepository.findOne({
                where: { coverFileId: file.id },
            });

            if (!article) {
                throw new NotFoundException('Imagen no encontrada.');
            }

        } else {
            throw new NotFoundException('Imagen no encontrada.');
        }

        return {
            content: await this.imagesStorage.readImage(file.storageKey),
            mimeType: file.mimeType,
        };
    }

    async saveImage(archivo: Express.Multer.File, domain: 'productos' | 'perfiles' | 'logos' | 'banners' | 'articulos' | 'categorias' | 'reportes', manager: EntityManager): Promise<FileEntity> {

        this.validateImage(archivo);
        let storageKey: string | undefined;

        try {
            storageKey = await this.imagesStorage.saveImage(archivo, domain);

            const file = manager.create(FileEntity, {
                originalName: archivo.originalname,
                storageKey,
                mimeType: archivo.mimetype,
                size: archivo.size,
            });

            return await manager.save(file);

        } catch (error) {
            if (storageKey) {
                await this.deletePhysicalImage(storageKey);
            }

            this.logger.error('Error al almacenar la imagen');
            throw new InternalServerErrorException('No se pudo almacenar la imagen');
        }
    }

    async deletePhysicalImage(storageKey: string): Promise<void> {
        try {
            await this.imagesStorage.deleteImage(storageKey);
        } catch {
            this.logger.error('No se pudo eliminar el archivo físico');
        }
    }
}