import { StockNotificationsModule } from '../stock-notifications/stock-notifications.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderEntity } from '../models/order.entity';
import { OrderItemEntity } from '../models/order-item.entity';
import { OrderStatusHistoryEntity } from '../models/order-status-history.entity';
import { CustomersModule } from '../customers/customers.module';
import { ProductsModule } from '../products/products.module';
import { CartsModule } from '../carts/carts.module';
import { ProducersModule } from '../producers/producers.module';
import { CheckoutController } from './checkout.controller';
import { CustomerOrdersController } from './customer-orders.controller';
import { ProducerOrdersController } from './producer-orders.controller';
import { AdminOrdersController } from './admin-orders.controller';
import { OrdersService } from './orders.service';

@Module({
    imports: [
        StockNotificationsModule,
        TypeOrmModule.forFeature([
            OrderEntity,
            OrderItemEntity,
            OrderStatusHistoryEntity,
        ]),
        CustomersModule,
        ProductsModule,
        CartsModule,
        ProducersModule,
    ],
    controllers: [
        CheckoutController,
        CustomerOrdersController,
        ProducerOrdersController,
        AdminOrdersController,
    ],
    providers: [OrdersService],
    exports: [OrdersService],
})
export class OrdersModule { }