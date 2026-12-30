import { StockNotificationsModule } from '../stock-notifications/stock-notifications.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReturnEntity } from '../models/return.entity';
import { ReturnItemEntity } from '../models/return-item.entity';
import { CustomersModule } from '../customers/customers.module';
import { ProductsModule } from '../products/products.module';
import { ReturnsService } from './returns.service';
import { CustomerReturnsController } from './customer-returns.controller';
import { AdminReturnsController } from './admin-returns.controller';

@Module({
    imports: [
        StockNotificationsModule,
        TypeOrmModule.forFeature([
            ReturnEntity,
            ReturnItemEntity,
        ]),
        CustomersModule,
        ProductsModule,
    ],
    controllers: [
        CustomerReturnsController,
        AdminReturnsController,
    ],
    providers: [
        ReturnsService,
    ],
})
export class ReturnsModule { }