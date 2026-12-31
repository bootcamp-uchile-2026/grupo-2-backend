import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, IsBoolean, IsIn } from 'class-validator';
import { ProducerBaseQueryDto } from './producer-base-query.dto';

export class ManagedProducerQueryDto extends ProducerBaseQueryDto {
  @ApiPropertyOptional({ maxLength: 150, example: 'La Despensa' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;

  @ApiPropertyOptional({ type: Boolean, example: true })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    enum: ['id', 'businessName', 'location', 'createdAt', 'firstName', 'lastName', 'email', 'isActive', 'lastLoginAt'],
    default: 'id',
  })
  @IsOptional()
  @IsIn(['id', 'businessName', 'location', 'createdAt', 'firstName', 'lastName', 'email', 'isActive', 'lastLoginAt'])
  sortBy: string = 'id';
}
