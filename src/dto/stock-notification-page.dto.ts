import { ApiProperty } from '@nestjs/swagger';
import { StockNotificationResponseDto } from './stock-notification-response.dto';
import { PageMetaDto } from './page-meta.dto';

export class StockNotificationPageDto extends PageMetaDto {

    @ApiProperty({ type: [StockNotificationResponseDto] })
    content: StockNotificationResponseDto[];
}
