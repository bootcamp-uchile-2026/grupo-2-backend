import { ApiProperty } from '@nestjs/swagger';

export class FileResponseDto {

    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty({ example: '/files/550e8400-e29b-41d4-a716-446655440000/content' })
    url: string;

    @ApiProperty({ example: 'image/jpeg' })
    mimeType: string;
}