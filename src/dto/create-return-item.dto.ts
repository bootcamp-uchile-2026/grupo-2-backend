import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max } from 'class-validator';

export class CreateReturnItemDto {

    @ApiProperty({ minimum: 1, maximum: 2147483647,  example: 41 })
    @IsInt()
    @Min(1)
    @Max(2147483647)
    orderItemId: number;

    @ApiProperty({
        minimum: 1,
        maximum: 3,
        example: 1,
    })
    @IsInt()
    @Min(1)
    @Max(3)
    quantity: number;
}