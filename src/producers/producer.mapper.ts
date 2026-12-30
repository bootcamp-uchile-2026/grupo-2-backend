import { imageUrl } from '../common/utils/image-url';
import { ProducerEntity } from '../models/producer.entity';
import { ProducerSummaryDto } from '../dto/producer-summary.dto';
import { ProducerDetailDto } from '../dto/producer-detail.dto';
import { ProducerProfileDto } from '../dto/producer-profile.dto';
import { SustainabilityAttributeDto } from '../dto/product-green-footprint.dto';

export class ProducerMapper {

    static toSummaryDto(producer: ProducerEntity): ProducerSummaryDto {
        return {
            id: producer.id,
            businessName: producer.businessName,
            shortDescription: producer.shortDescription,
            bannerFileId: producer.bannerFileId,
            bannerUrl: imageUrl(producer.bannerFileId),
            description: producer.description,
            logoFileId: producer.logoFileId,
            logoUrl: imageUrl(producer.logoFileId),
            location: producer.location,
            firstName: producer.user.firstName,
            lastName: producer.user.lastName,
            profileFileId: producer.user.profileFileId,
            profileImageUrl: imageUrl(producer.user.profileFileId),
            categoryId: producer.categoryId,
            categoryName: producer.category?.name ?? null,
        };
    }

    static toDetailDto(producer: ProducerEntity, sustainabilityAttributes: SustainabilityAttributeDto[] = []): ProducerDetailDto {
        return {
            ...this.toSummaryDto(producer),
            websiteUrl: producer.websiteUrl,
            instagramUrl: producer.instagramUrl,
            facebookUrl: producer.facebookUrl,
            videoUrl: producer.videoUrl,
            videoDescription: producer.videoDescription,
            sustainabilityAttributes,
        };
    }

    static toProfileDto(producer: ProducerEntity, sustainabilityAttributes: SustainabilityAttributeDto[] = []): ProducerProfileDto {
        return {
            ...this.toDetailDto(producer, sustainabilityAttributes),
            profileImageUrl: imageUrl(producer.user.profileFileId, true),
            logoUrl: imageUrl(producer.logoFileId, true),
            bannerUrl: imageUrl(producer.bannerFileId, true),
            userId: producer.userId,
            email: producer.user.email,
            phone: producer.user.phone,
            isActive: producer.user.isActive,
            privacyAcceptedAt: producer.user.privacyAcceptedAt.toISOString(),
            createdAt: producer.createdAt.toISOString(),
        };
    }
}
