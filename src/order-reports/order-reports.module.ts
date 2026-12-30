import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderReportEntity } from '../models/order-report.entity';
import { OrderEntity } from '../models/order.entity';
import { CustomerEntity } from '../models/customer.entity';
import { FilesModule } from '../files/files.module';
import { OrderReportsService } from './order-reports.service';
import { CustomerOrderReportsController } from './customer-order-reports.controller';
import { AdminOrderReportsController } from './admin-order-reports.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            OrderReportEntity,
            OrderEntity,
            CustomerEntity,
        ]),
        FilesModule,
    ],
    controllers: [
        CustomerOrderReportsController,
        AdminOrderReportsController,
    ],
    providers: [OrderReportsService],
})
export class OrderReportsModule {}
