import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, IsBoolean } from 'class-validator';
import { ProducerQueryDto } from './producer-query.dto';

export class ManagedProducerQueryDto extends ProducerQueryDto {

    @ApiPropertyOptional({ example: 'La Despensa' })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    search?: string;

    @ApiPropertyOptional({ type: Boolean, example: true })
    @IsOptional()
    @Transform(({ value }) => value === 'true' ? true : value === 'false' ? false : value)
    @IsBoolean()
    isActive?: boolean;
}
