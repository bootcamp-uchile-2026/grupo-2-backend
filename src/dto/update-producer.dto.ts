import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, IsNotEmpty, IsOptional, MaxLength, ValidateIf, IsUrl, IsInt, Min, Max, IsArray, ArrayUnique, ArrayMaxSize } from 'class-validator';

export class UpdateProducerDto {

    @ApiPropertyOptional({ example: 'emprendedor@buenorigen.test' })
    @ValidateIf((object, value) => value !== undefined)
    @IsEmail()
    @MaxLength(255)
    email?: string;

    @ApiPropertyOptional({ example: 'Felipe' })
    @ValidateIf((object, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    firstName?: string;

    @ApiPropertyOptional({ example: 'González', type: String, nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    lastName?: string | null;

    @ApiPropertyOptional({ example: '+56912345678', type: String, nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(20)
    phone?: string | null;

    @ApiPropertyOptional({ example: 'EcoNatural' })
    @ValidateIf((object, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    businessName?: string;

    @ApiPropertyOptional({ example: 'Productos amigables con el medioambiente.', type: String, nullable: true })
    @IsOptional()
    @IsString()
    description?: string | null;

    @ApiPropertyOptional({ example: 'Valparaíso, Chile', type: String, nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    location?: string | null;

    @ApiPropertyOptional({ example: 'https://ejemplo.cl', type: String, nullable: true })
    @IsOptional()
    @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
    @MaxLength(500)
    websiteUrl?: string | null;

    @ApiPropertyOptional({ example: 3, type: Number, nullable: true })
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(2147483647)
    categoryId?: number | null;

    @ApiPropertyOptional({ example: 'https://www.instagram.com/huertaviva/', type: String, nullable: true })
    @IsOptional()
    @IsUrl({ protocols: ['https'], require_protocol: true })
    @MaxLength(500)
    instagramUrl?: string | null;

    @ApiPropertyOptional({ example: 'https://www.facebook.com/huertaviva/', type: String, nullable: true })
    @IsOptional()
    @IsUrl({ protocols: ['https'], require_protocol: true })
    @MaxLength(500)
    facebookUrl?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true })
    @IsOptional()
    @IsUrl({ protocols: ['https'], require_protocol: true })
    @MaxLength(500)
    videoUrl?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 5000 })
    @IsOptional()
    @IsString()
    @MaxLength(5000)
    videoDescription?: string | null;

    @ApiPropertyOptional({ type: [Number], example: [6, 11], maxItems: 30 })
    @ValidateIf((object, value) => value !== undefined)
    @IsArray()
    @ArrayUnique()
    @ArrayMaxSize(30)
    @IsInt({ each: true })
    @Min(1, { each: true })
    @Max(2147483647, { each: true })
    sustainabilityAttributeIds?: number[];

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 300 })
    @IsOptional()
    @IsString()
    @MaxLength(300)
    shortDescription?: string | null;
}
