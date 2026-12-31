import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, MaxLength, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';
import { OrderReportStatus } from '../models/order-report.entity';

export class UpdateOrderReportStatusDto {
  @ApiProperty({ enum: OrderReportStatus, example: OrderReportStatus.IN_REVIEW })
  @IsEnum(OrderReportStatus)
  status!: OrderReportStatus;

  @ApiPropertyOptional({ example: 'Se contactó al cliente para gestionar el problema.', maxLength: 2000 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(2000)
  adminNotes?: string;
}
