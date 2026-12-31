import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, IsNotEmpty, MaxLength, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';
import { OrderStatus } from '../models/order.entity';

export class UpdateOrderStatusDto {
  @ApiProperty({
    enum: OrderStatus,
    example: OrderStatus.SHIPPED,
    description: 'Nuevo estado del pedido',
  })
  @IsEnum(OrderStatus)
  status!: OrderStatus;

  @ApiPropertyOptional({
    example: 'Starken',
    description: 'Transportista obligatorio al registrar el despacho.',
    maxLength: 100,
  })
  @ValidateIf((dto: UpdateOrderStatusDto) => dto.status === OrderStatus.SHIPPED || dto.shippingCarrier !== undefined)
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  shippingCarrier?: string;

  @ApiPropertyOptional({
    example: 'BE1048CL',
    description: 'Numero de seguimiento obligatorio al registrar el despacho.',
    maxLength: 100,
  })
  @ValidateIf((dto: UpdateOrderStatusDto) => dto.status === OrderStatus.SHIPPED || dto.trackingNumber !== undefined)
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  trackingNumber?: string;
}
