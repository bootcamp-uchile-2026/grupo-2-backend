import { productCode } from '../common/utils/product-code';
import { imageUrl } from '../common/utils/image-url';
import { InternalServerErrorException } from '@nestjs/common';
import { ProductEntity, ProductPublicationStatus, isCompleteProduct } from '../models/product.entity';
import { ProductSummaryDto } from '../dto/product-summary.dto';
import { ManagedProductSummaryDto } from '../dto/managed-product-summary.dto';
import { SustainabilityAttributeDto } from '../dto/product-green-footprint.dto';

export class ProductMapper {

    static toManagedSummaryDto(product: ProductEntity, activeOfferPrice: number | null, greenPoints: number | null, rating: number | null, reviewCount: number, primaryImageFileId: string | null, sustainabilityAttributes: SustainabilityAttributeDto[]): ManagedProductSummaryDto {

        const finalPrice = activeOfferPrice ?? product.price;
        const discountPercentage = activeOfferPrice === null || product.price === null
            ? 0 : Math.round(((product.price - activeOfferPrice) / product.price) * 100);

        return {
            id: product.id,
            productCode: productCode(product.id),
            isFeatured: product.isFeatured,
            name: product.name,
            producerId: product.producerId,
            producerName: product.producer.businessName,
            categoryId: product.categoryId,
            price: product.price,
            offerPrice: activeOfferPrice,
            finalPrice,
            discountPercentage,
            stock: product.stock,
            available: product.publicationStatus === ProductPublicationStatus.PUBLISHED &&
                product.deletedAt === null && product.stock !== null && product.stock > 0,
            co2Avoided: product.co2Avoided === null ? null : Number(product.co2Avoided),
            greenPoints,
            rating,
            reviewCount,
            primaryImageFileId,
            primaryImageUrl: imageUrl(primaryImageFileId, true),
            sustainabilityAttributes,
            publicationStatus: product.publicationStatus,
        };
    }

    static toSummaryDto(product: ProductEntity, activeOfferPrice: number | null, greenPoints: number | null, rating: number | null, reviewCount: number, primaryImageFileId: string | null, sustainabilityAttributes: SustainabilityAttributeDto[]): ProductSummaryDto {

        if (!isCompleteProduct(product) || greenPoints === null || product.stock === null) {
            throw new InternalServerErrorException('El producto contiene información comercial incompleta.');
        }

        const { publicationStatus, ...summary } = this.toManagedSummaryDto(
            product, activeOfferPrice, greenPoints, rating, reviewCount, primaryImageFileId, sustainabilityAttributes,
        );

        return {
            ...summary,
            primaryImageUrl: imageUrl(primaryImageFileId),
            name: product.name,
            categoryId: product.categoryId,
            price: product.price,
            finalPrice: activeOfferPrice ?? product.price,
            stock: product.stock,
            co2Avoided: Number(product.co2Avoided),
            greenPoints,
        };
    }
}
