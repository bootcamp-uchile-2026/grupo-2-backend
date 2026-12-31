import { ApiProperty } from '@nestjs/swagger';
import { SustainabilityClassification } from '../models/sustainability-attribute.entity';

export class SustainabilityAttributeDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Reciclable' })
  name!: string;

  @ApiProperty({
    type: String,
    nullable: true,
  })
  description!: string | null;

  @ApiProperty({ enum: SustainabilityClassification, example: SustainabilityClassification.ENVIRONMENTAL })
  classification!: SustainabilityClassification;
}

export class SustainabilityAttributeGroupDto {
  @ApiProperty({ enum: SustainabilityClassification })
  classification!: SustainabilityClassification;

  @ApiProperty({ example: 'Ambientales' })
  name!: string;

  @ApiProperty({ type: SustainabilityAttributeDto, isArray: true })
  attributes!: SustainabilityAttributeDto[];
}

export class ProductGreenFootprintDto {
  @ApiProperty({ example: 65 })
  productId!: number;

  @ApiProperty({ example: 3.0562 })
  co2Avoided!: number;

  @ApiProperty({ example: 305 })
  greenPoints!: number;

  @ApiProperty({ type: [String], example: ['Yute', 'Madera reciclada'] })
  materials!: string[];

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Elaborado artesanalmente.',
  })
  productionProcess!: string | null;

  @ApiProperty({
    type: SustainabilityAttributeDto,
    isArray: true,
  })
  sustainabilityAttributes!: SustainabilityAttributeDto[];
}
