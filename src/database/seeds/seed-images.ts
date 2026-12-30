import { ConfigService } from '@nestjs/config';
import { EntityManager } from 'typeorm';
import { readFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { ImagesStorage } from '../../files/images.storage';

type ImageDomain = 'productos' | 'perfiles' | 'logos' | 'banners' | 'articulos' | 'categorias';

export class SeedImages {
    private readonly storage = new ImagesStorage(new ConfigService());
    private readonly createdKeys: string[] = [];

    async save(manager: EntityManager, relativePath: string, domain: ImageDomain): Promise<string> {
        const buffer = await readFile(join(__dirname, 'images', relativePath));

        const mimeTypes: Record<string, string> = {
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.webp': 'image/webp',
        };

        const mimetype = mimeTypes[extname(relativePath).toLowerCase()];

        if (!mimetype || buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
            throw new Error(`Imagen invalida: ${relativePath}`);
        }

        const file = {
            originalname: basename(relativePath),
            mimetype,
            buffer,
            size: buffer.length,
        } as Express.Multer.File;

        const storageKey = await this.storage.saveImage(file, domain);

        this.createdKeys.push(storageKey);

        const [saved] = await manager.query(`
            INSERT INTO files (original_name, storage_key, mime_type, size)
            VALUES ($1, $2, $3, $4)
            RETURNING id
        `, [file.originalname, storageKey, mimetype, buffer.length]);

        return saved.id;
    }

    async rollback(): Promise<void> {
        for (const key of this.createdKeys) {
            await this.storage.deleteImage(key);
        }
    }
}
