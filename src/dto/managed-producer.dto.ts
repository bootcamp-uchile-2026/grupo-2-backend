import { ApiProperty } from '@nestjs/swagger';
import { ProducerProfileDto } from './producer-profile.dto';

export class ManagedProducerDto extends ProducerProfileDto {

    @ApiProperty({ example: 'PRO-001' })
    producerCode: string;

    @ApiProperty({ type: String, format: 'date-time', nullable: true })
    lastLoginAt: string | null;

    @ApiProperty({ example: 1 })
    activeSessions: number;

    @ApiProperty({ example: 8 })
    publishedProducts: number;

    @ApiProperty({ example: 2 })
    pendingOrders: number;
}
