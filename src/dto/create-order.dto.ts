import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, ValidateIf, Min, Max } from 'class-validator';
import { PaymentMethod, DeliveryMethod } from '../models/order.entity';

export class CreateOrderDto {

    @ApiProperty({ maximum: 2147483647,
        description: 'Identificador de la dirección de despacho.',
        example: 11,
        minimum: 1})
    @IsInt()
    @Min(1)
    @Max(2147483647)
    addressId: number;

    @ApiProperty({
        description: 'Método de pago seleccionado.',
        enum: PaymentMethod,
        example: PaymentMethod.WEBPAY,
    })
    @IsEnum(PaymentMethod)
    paymentMethod: PaymentMethod;

    @ApiPropertyOptional({
        description: 'Modalidad de entrega del pedido.',
        enum: DeliveryMethod,
        default: DeliveryMethod.HOME_DELIVERY,
    })
    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(DeliveryMethod)
    deliveryMethod: DeliveryMethod = DeliveryMethod.HOME_DELIVERY;

    @ApiPropertyOptional({ maximum: 2147483647,
        description: 'Cantidad de puntos verdes que se desea utilizar.',
        example: 500,
        default: 0,
        minimum: 0,
    })
    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(2147483647)
    greenPointsToRedeem: number = 0;

    @ApiProperty({ maximum: 2147483647,
        description: 'Total informado en la vista previa de compra.',
        example: 22490,
        minimum: 1,
    })
    @IsInt()
    @Min(1)
    @Max(2147483647)
    expectedTotal: number;
}