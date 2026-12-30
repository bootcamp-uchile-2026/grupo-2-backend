import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export function ImageUpload(withFields = false) {
    return applyDecorators(
        UseInterceptors(FileInterceptor('file', {
            storage: memoryStorage(),
            limits: {
                fileSize: MAX_IMAGE_SIZE,
                files: 1,
                ...(withFields ? { fields: 2, fieldSize: 16 * 1024 } : {}),
            },
        })),
    );
}
