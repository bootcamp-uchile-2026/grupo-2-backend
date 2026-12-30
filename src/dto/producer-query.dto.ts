import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { ProducerBaseQueryDto } from './producer-base-query.dto';

export class ProducerQueryDto extends ProducerBaseQueryDto {

    @ApiPropertyOptional({ enum: ['id', 'businessName', 'location', 'createdAt'], default: 'id' })
    @IsOptional()
    @IsIn(['id', 'businessName', 'location', 'createdAt'])
    sortBy: string = 'id';
}
