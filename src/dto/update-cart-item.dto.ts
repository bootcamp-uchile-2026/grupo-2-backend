import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min, Max, ValidateIf } from 'class-validator';

export class UpdateCartItemDto {

    @ApiPropertyOptional({
        description: 'Nueva cantidad del producto dentro del carrito.',
        example: 3,
        minimum: 1,
        maximum: 3
    })
    @ValidateIf((object, value) => value !== undefined)
    @IsInt()
    @Min(1)
    @Max(3)
    quantity?: number;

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
