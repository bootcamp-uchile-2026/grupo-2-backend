import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsOptional, IsBoolean } from 'class-validator';

export class GoogleLoginDto {

    @ApiProperty({
        description: 'ID Token emitido por Google.',
        writeOnly: true,
        maxLength: 8192,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(8192)
    idToken: string;

    @ApiPropertyOptional({
        example: true,
        description: 'Aceptación de la política de privacidad, obligatoria para clientes nuevos.',
    })
    @IsOptional()
    @IsBoolean()
    privacyAccepted?: boolean;
}
