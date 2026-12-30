import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, IsNotEmpty, IsOptional, MaxLength, ValidateIf } from 'class-validator';

export class UpdateCustomerDto {

    @ApiPropertyOptional({ maxLength: 255, format: 'email',
        example: 'cliente@correo.com',
    })
    @ValidateIf((object, value) => value !== undefined)
    @IsEmail()
    @MaxLength(255)
    email?: string;

    @ApiPropertyOptional({ maxLength: 100,
        example: 'Javiera',
    })
    @ValidateIf((object, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    firstName?: string;

    @ApiPropertyOptional({ maxLength: 100,
        example: 'Soto',
        type: String,
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    lastName?: string | null;

    @ApiPropertyOptional({ maxLength: 20,
        example: '+56912345678',
        type: String,
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(20)
    phone?: string | null;
}
