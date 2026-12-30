import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min, Max, ValidateIf } from 'class-validator';

export class AddCartItemDto {

    @ApiProperty({ maximum: 2147483647,
        description: 'Identificador del producto.',
        example: 65,
        minimum: 1})
    @IsInt()
    @Min(1)
    @Max(2147483647)
    productId: number;

    @ApiProperty({
        description: 'Cantidad de unidades que se agregarán al carrito.',
        example: 2,
        minimum: 1,
        maximum: 3})
    @IsInt()
    @Min(1)
    @Max(3)
    quantity: number;

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647,
        example: 1,
        description: 'Identificador de la variante seleccionada.',
    })
    @ValidateIf((object, value) => value !== undefined)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    variantId?: number;
}
