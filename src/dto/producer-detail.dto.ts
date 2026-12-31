import { SustainabilityAttributeDto } from './product-green-footprint.dto';
import { ApiProperty } from '@nestjs/swagger';
import { ProducerSummaryDto } from './producer-summary.dto';

export class ProducerDetailDto extends ProducerSummaryDto {
  @ApiProperty({
    type: String,
    nullable: true,
    example: 'https://ejemplo.cl',
  })
  websiteUrl!: string | null;

  @ApiProperty({ type: String, nullable: true })
  instagramUrl!: string | null;

  @ApiProperty({ type: String, nullable: true })
  facebookUrl!: string | null;

  @ApiProperty({ type: String, nullable: true })
  videoUrl!: string | null;

  @ApiProperty({ type: String, nullable: true })
  videoDescription!: string | null;

  @ApiProperty({ type: [SustainabilityAttributeDto] })
  sustainabilityAttributes!: SustainabilityAttributeDto[];
}
