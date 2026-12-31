import { ApiProperty } from '@nestjs/swagger';

export class ProducerSummaryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'EcoRaíz' })
  businessName!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Emprendimiento de productos sustentables.',
  })
  description!: string | null;

  @ApiProperty({
    type: String,
    format: 'uuid',
    nullable: true,
    example: null,
  })
  logoFileId!: string | null;

  @ApiProperty({ type: String, nullable: true })
  logoUrl!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Santiago, Chile',
  })
  location!: string | null;

  @ApiProperty({ example: 'Sofía' })
  firstName!: string;

  @ApiProperty({ type: String, nullable: true, example: 'Garrido' })
  lastName!: string | null;

  @ApiProperty({ type: Number, nullable: true, example: 3 })
  categoryId!: number | null;

  @ApiProperty({ type: String, nullable: true, example: 'Huerto y Jardinería' })
  categoryName!: string | null;

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  profileFileId!: string | null;

  @ApiProperty({ type: String, nullable: true })
  profileImageUrl!: string | null;

  @ApiProperty({ type: String, nullable: true, maxLength: 300 })
  shortDescription!: string | null;

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  bannerFileId!: string | null;

  @ApiProperty({ type: String, nullable: true })
  bannerUrl!: string | null;
}
