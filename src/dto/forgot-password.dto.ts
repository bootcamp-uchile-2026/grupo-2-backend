import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class ForgotPasswordDto {

    @ApiProperty({ format: 'email',  example: 'cliente@ejemplo.cl', maxLength: 255 })
    @IsEmail()
    @IsNotEmpty()
    @MaxLength(255)
    email: string;
}
