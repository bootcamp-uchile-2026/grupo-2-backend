import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class ChangePasswordDto {

    @ApiProperty({ maxLength: 128, writeOnly: true })
    @IsString()
    @IsNotEmpty()
    @MaxLength(128)
    currentPassword: string;

    @ApiProperty({ minLength: 8, maxLength: 128, writeOnly: true })
    @IsString()
    @MinLength(8)
    @MaxLength(128)
    newPassword: string;
}
