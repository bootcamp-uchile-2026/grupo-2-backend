import { ProducerSustainabilityAttributeEntity } from '../models/producer-sustainability-attribute.entity';
import { SustainabilityAttributeEntity } from '../models/sustainability-attribute.entity';
import { CategoryEntity } from '../models/category.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProducerEntity } from '../models/producer.entity';
import { ProducersController } from './producers.controller';
import { ProducersService } from './producers.service';
import { ProductsModule } from '../products/products.module';
import { FilesModule } from '../files/files.module';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            ProducerEntity,
            ProducerSustainabilityAttributeEntity,
            SustainabilityAttributeEntity,
            CategoryEntity,
        ]),
        ProductsModule,
        FilesModule,
        AuthModule,
    ],
    controllers: [ProducersController],
    providers: [ProducersService],
    exports: [ProducersService],
})
export class ProducersModule { }