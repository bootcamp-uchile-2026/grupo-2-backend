import { DeliveryMethod } from '../models/order.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, ValidateIf, Min, IsEnum, Max } from 'class-validator';

export class CheckoutPreviewDto {

    @ApiProperty({ maximum: 2147483647,
        description: 'Identificador de la dirección de despacho.',
        example: 11,
        minimum: 1})
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    addressId: number;

    @ApiPropertyOptional({
        enum: DeliveryMethod,
        default: DeliveryMethod.HOME_DELIVERY,
    })
    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(DeliveryMethod)
    deliveryMethod: DeliveryMethod = DeliveryMethod.HOME_DELIVERY;

    @ApiPropertyOptional({ maximum: 2147483647,
        description: 'Cantidad de puntos verdes que se desea utilizar.',
        example: 500,
        minimum: 0,
        default: 0})
    @Type(() => Number)
    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(2147483647)
    greenPointsToRedeem: number = 0;
}