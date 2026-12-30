import { ProducerSustainabilityAttributeEntity } from '../models/producer-sustainability-attribute.entity';
import { SustainabilityAttributeEntity } from '../models/sustainability-attribute.entity';
import { CategoryEntity } from '../models/category.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProducerEntity } from '../models/producer.entity';
import { ProducersController } from './producers.controller';
import { ProducersService } from './producers.service';
import { ProductsModule } from '../products/products.module';
import { CategoriesModule } from '../categories/categories.module';
import { CategoryExistsPipe } from '../common/pipes/category-exists.pipe';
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
        CategoriesModule,
        FilesModule,
        AuthModule,
    ],
    controllers: [ProducersController],
    providers: [ProducersService, CategoryExistsPipe],
    exports: [ProducersService],
})
export class ProducersModule { }