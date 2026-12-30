import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {

    @ApiProperty({ example: 400 })
    statusCode: number;

    @ApiProperty({
        oneOf: [
            { type: 'string' },
            { type: 'array', items: { type: 'string' } },
        ],
        example: 'El identificador debe ser un número entero positivo válido.',
    })
    message: string | string[];

    @ApiProperty({ example: 'Bad Request' })
    error: string;

    @ApiProperty({ example: '68cbd350-2f03-47ba-b4c2-7b52893e12a1' })
    requestId: string;

    @ApiProperty({ example: '2026-12-30T13:40:00.000Z' })
    timestamp: string;

    @ApiProperty({ example: '/products/2147483648' })
    path: string;
}
