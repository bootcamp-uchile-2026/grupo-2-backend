import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, IsDateString, Min, Max, MaxLength, Matches } from 'class-validator';

export class ProductSpecializedDetailsDto {

    @ApiPropertyOptional({ minimum: 0.01, maximum: 99999999.99, type: Number,
        example: 500,
        nullable: true,
    })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01)
    @Max(99999999.99)
    weightG?: number | null;

    @ApiPropertyOptional({ minimum: 0.01, maximum: 99999999.99, type: Number,
        example: 250,
        nullable: true,
    })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01)
    @Max(99999999.99)
    volumeMl?: number | null;

    @ApiPropertyOptional({ type: String,
        example: 'Ingredientes naturales',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    ingredients?: string | null;

    @ApiPropertyOptional({ type: String,
        example: 'Puede contener frutos secos',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    allergens?: string | null;

    @ApiPropertyOptional({ format: 'date', type: String,
        example: '2027-12-31',
        nullable: true,
    })
    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    expirationDate?: string | null;

    @ApiPropertyOptional({ maxLength: 100, type: String,
        example: 'Todo tipo de piel',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    skinType?: string | null;

    @ApiPropertyOptional({ maxLength: 150, type: String,
        example: 'Algodón',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    material?: string | null;

    @ApiPropertyOptional({ minimum: 0.01, maximum: 99999999.99, type: Number,
        example: 15,
        nullable: true,
    })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01)
    @Max(99999999.99)
    heightCm?: number | null;

    @ApiPropertyOptional({ minimum: 0.01, maximum: 99999999.99, type: Number,
        example: 20,
        nullable: true,
    })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01)
    @Max(99999999.99)
    widthCm?: number | null;

    @ApiPropertyOptional({ minimum: 0.01, maximum: 99999999.99, type: Number,
        example: 10,
        nullable: true,
    })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01)
    @Max(99999999.99)
    depthCm?: number | null;

    @ApiPropertyOptional({ maxLength: 100, type: String,
        example: 'Exterior',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    usageType?: string | null;

    @ApiPropertyOptional({ type: String,
        example: 'Componentes biodegradables',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    composition?: string | null;

    @ApiPropertyOptional({ maxLength: 150, type: String,
        example: 'Madera y cerámica',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    applicationSurface?: string | null;

    @ApiPropertyOptional({ maxLength: 100, type: String,
        example: 'Lavanda',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    fragrance?: string | null;

    @ApiPropertyOptional({ minimum: 0.01, maximum: 999999.99, type: Number,
        example: 30,
        nullable: true,
    })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01)
    @Max(999999.99)
    durationHours?: number | null;

    @ApiPropertyOptional({ maxLength: 100, type: String,
        example: 'Vela',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    format?: string | null;



    @ApiPropertyOptional({ maxLength: 50, type: String,
        example: 'Perro',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    petType?: string | null;
}