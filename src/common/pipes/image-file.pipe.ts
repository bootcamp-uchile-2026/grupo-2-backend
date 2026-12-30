import { ParseFilePipe, MaxFileSizeValidator, FileTypeValidator } from '@nestjs/common';
import { MAX_IMAGE_SIZE } from '../decorators/image-upload.decorator';

export class ImageFilePipe extends ParseFilePipe {

    constructor(fileIsRequired = true) {
        super({
            fileIsRequired,
            validators: [
                new MaxFileSizeValidator({ maxSize: MAX_IMAGE_SIZE + 1 }),
                new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
            ],
        });
    }
}
