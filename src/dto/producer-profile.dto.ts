import { ApiProperty } from '@nestjs/swagger';
import { ProducerDetailDto } from './producer-detail.dto';

export class ProducerProfileDto extends ProducerDetailDto {

    @ApiProperty({ example: 30 })
    userId: number;

    @ApiProperty({ example: 'emprendedor@buenorigen.test' })
    email: string;

    @ApiProperty({ example: '+56912345678', type: String, nullable: true })
    phone: string | null;

    @ApiProperty({ example: true })
    isActive: boolean;

    @ApiProperty({ type: String, format: 'date-time' })
    privacyAcceptedAt: string;

    @ApiProperty({ type: String, format: 'date-time' })
    createdAt: string;
}