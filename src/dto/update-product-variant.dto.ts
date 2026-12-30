import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min, Max, IsBoolean, ValidateIf } from 'class-validator';
import { PartialType } from '@nestjs/swagger';
import { CreateProductVariantDto } from './create-product-variant.dto';

export class UpdateProductVariantDto extends PartialType(CreateProductVariantDto, {
    skipNullProperties: false,
}) {

    @ApiPropertyOptional({ minimum: 1, maximum: 2147483647,  example: 1 })
    @ValidateIf((object, value) => value !== undefined)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    id?: number;

    @ApiPropertyOptional({ example: true })
    @ValidateIf((object, value) => value !== undefined)
    @IsBoolean()
    isActive?: boolean;
}
