import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileEntity } from '../models/file.entity';
import { UserEntity } from '../models/user.entity';
import { ArticleEntity } from '../models/article.entity';
import { ProductEntity } from '../models/product.entity';
import { FilesService } from './files.service';
import { ImagesStorage } from './images.storage';
import { FilesController } from './files.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([FileEntity, UserEntity, ArticleEntity, ProductEntity]),
    ],
    controllers: [FilesController],
    providers: [FilesService, ImagesStorage],
    exports: [FilesService],
})
export class FilesModule { }
