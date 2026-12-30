import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, Matches, IsInt, Min, Max } from 'class-validator';

export class CreateProductVariantDto {

    @ApiPropertyOptional({ maxLength: 50,  type: String, nullable: true, example: 'M' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    @Matches(/\S/)
    size?: string | null;

    @ApiPropertyOptional({ maxLength: 50,  type: String, nullable: true, example: 'Verde' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    @Matches(/\S/)
    color?: string | null;

    @ApiProperty({ minimum: 0, maximum: 2147483647,  example: 10 })
    @IsInt()
    @Min(0)
    @Max(2147483647)
    stock: number;
}
