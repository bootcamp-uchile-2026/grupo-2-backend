import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, Matches, IsInt, Min, Max } from 'class-validator';

export class CreateProductVariantDto {

    @ApiPropertyOptional({ type: String, nullable: true, example: 'M' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    @Matches(/\S/)
    size?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, example: 'Verde' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    @Matches(/\S/)
    color?: string | null;

    @ApiProperty({ example: 10 })
    @IsInt()
    @Min(0)
    @Max(2147483647)
    stock: number;
}
