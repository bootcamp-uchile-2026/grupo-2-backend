import { ApiProperty } from '@nestjs/swagger';
import { OrderStatusHistoryDto } from './order-status-history.dto';

export class AdminOrderStatusHistoryDto extends OrderStatusHistoryDto {

    @ApiProperty({ example: 1 })
    changedByUserId: number;

    @ApiProperty({ example: 'Administrador' })
    changedByName: string;
}
