import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max } from 'class-validator';

export class AddFavoriteDto {
  @ApiProperty({
    maximum: 2147483647,
    description: 'Identificador del producto que se agregará a favoritos.',
    example: 12,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  productId!: number;
}
