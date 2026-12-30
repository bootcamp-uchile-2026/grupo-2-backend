import { ApiProperty } from '@nestjs/swagger';

export class PageMetaDto {

    @ApiProperty({ example: 0 })
    page: number;

    @ApiProperty({ example: 20 })
    size: number;

    @ApiProperty({ example: 64 })
    totalElements: number;

    @ApiProperty({ example: 4 })
    totalPages: number;

    @ApiProperty({ example: 'id' })
    sortBy: string;

    @ApiProperty({ example: 'ASC', enum: ['ASC', 'DESC'] })
    sortDirection: string;
}
