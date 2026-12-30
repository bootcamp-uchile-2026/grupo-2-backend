import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, IsDateString, Matches } from 'class-validator';
import { OrderQueryDto } from './order-query.dto';

export class AdminOrderQueryDto extends OrderQueryDto {

    @ApiPropertyOptional({
        description: 'Buscar por número de pedido, cliente o productor.',
        example: 'BO-000001',
        maxLength: 150,
    })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    search?: string;

    @ApiPropertyOptional({ type: String, format: 'date', example: '2026-12-01' })
    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    startDate?: string;

    @ApiPropertyOptional({ type: String, format: 'date', example: '2026-12-31' })
    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    endDate?: string;
}
