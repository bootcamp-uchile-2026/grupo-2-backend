import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StockNotificationEntity } from '../models/stock-notification.entity';
import { CustomersModule } from '../customers/customers.module';
import { MailModule } from '../common/mail/mail.module';
import { StockNotificationsController } from './stock-notifications.controller';
import { StockNotificationsService } from './stock-notifications.service';
import { StockNotificationDeliveryService } from './stock-notification-delivery.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([StockNotificationEntity]),
        CustomersModule,
        MailModule,
    ],
    controllers: [StockNotificationsController],
    providers: [StockNotificationsService, StockNotificationDeliveryService],
    exports: [StockNotificationsService, StockNotificationDeliveryService],
})
export class StockNotificationsModule {}
