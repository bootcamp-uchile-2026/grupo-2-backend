import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength, ValidateIf } from 'class-validator';

export class UpdateAddressDto {

    @ApiPropertyOptional({ maxLength: 50, type: String,
        description: 'Nombre identificativo de la dirección.',
        example: 'Trabajo',
        nullable: true})
    @IsOptional()
    @IsString()
    @MaxLength(50)
    label?: string | null;

    @ApiPropertyOptional({ maxLength: 150,
        description: 'Nombre de la persona que recibirá el pedido.',
        example: 'María González'})
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    recipientName?: string;

    @ApiPropertyOptional({ maxLength: 20,
        description: 'Teléfono de contacto del destinatario.',
        example: '+56987654321'})
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    recipientPhone?: string;

    @ApiPropertyOptional({ maxLength: 150,
        description: 'Nombre de la calle o avenida.',
        example: 'Avenida Providencia'})
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    street?: string;

    @ApiPropertyOptional({ maxLength: 20,
        description: 'Número de la dirección.',
        example: '1500'})
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    streetNumber?: string;

    @ApiPropertyOptional({ maxLength: 30, type: String,
        description: 'Departamento u oficina.',
        example: '604',
        nullable: true})
    @IsOptional()
    @IsString()
    @MaxLength(30)
    apartment?: string | null;

    @ApiPropertyOptional({ maxLength: 100,
        description: 'Comuna de despacho.',
        example: 'Providencia'})
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    commune?: string;

    @ApiPropertyOptional({ maxLength: 100,
        description: 'Región de despacho.',
        example: 'Metropolitana de Santiago'})
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    region?: string;

    @ApiPropertyOptional({ maxLength: 255, type: String,
        description: 'Información adicional para facilitar la entrega.',
        example: 'Llamar antes de entregar.',
        nullable: true})
    @IsOptional()
    @IsString()
    @MaxLength(255)
    reference?: string | null;
}