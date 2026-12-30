import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min, Max, ValidateIf } from 'class-validator';

export class CreateStockNotificationDto {

    @ApiProperty({ minimum: 1, maximum: 2147483647,
        description: 'Identificador del producto agotado.',
        example: 41,
    })
    @IsInt()
    @Min(1)
    @Max(2147483647)
    productId: number;

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647,
        description: 'Identificador de la variante agotada. Si se omite, la solicitud corresponde al producto completo.',
        example: 25,
    })
    @ValidateIf((object, value) => value !== undefined)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    variantId?: number;
}
