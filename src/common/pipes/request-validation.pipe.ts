import { ArgumentMetadata, Injectable, ValidationPipe } from '@nestjs/common';

@Injectable()
export class RequestValidationPipe extends ValidationPipe {

    async transform(value: unknown, metadata: ArgumentMetadata) {

        if (metadata.type === 'param' && metadata.data && metadata.metatype === Number) {
            return value;
        }

        return super.transform(value, metadata);
    }
}
