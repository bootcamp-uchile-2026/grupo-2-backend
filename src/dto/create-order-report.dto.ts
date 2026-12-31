import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, MaxLength, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';
import { OrderReportReason } from '../models/order-report.entity';

export class CreateOrderReportDto {
  @ApiProperty({ enum: OrderReportReason, example: OrderReportReason.DAMAGED_PRODUCT })
  @IsEnum(OrderReportReason)
  reason!: OrderReportReason;

  @ApiPropertyOptional({ example: 'El producto llegó con el envase dañado.', maxLength: 2000 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(2000)
  description?: string;
}
