import { ApiProperty } from '@nestjs/swagger';
import { StockNotificationResponseDto } from './stock-notification-response.dto';

export class StockNotificationPageDto {

    @ApiProperty({ type: [StockNotificationResponseDto] })
    content: StockNotificationResponseDto[];

    @ApiProperty({ example: 0 })
    page: number;

    @ApiProperty({ example: 20 })
    size: number;

    @ApiProperty({ example: 5 })
    totalElements: number;

    @ApiProperty({ example: 1 })
    totalPages: number;

    @ApiProperty({ example: 'id' })
    sortBy: string;

    @ApiProperty({ example: 'ASC', enum: ['ASC', 'DESC'] })
    sortDirection: string;
}
