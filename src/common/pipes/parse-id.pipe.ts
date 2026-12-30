import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {

    transform(value: string): number {

        if (typeof value !== 'string' || !/^\d+$/.test(value)) {
            throw new BadRequestException('El identificador debe ser un número entero positivo.');
        }

        const id = Number(value);

        if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
            throw new BadRequestException('El identificador está fuera del rango permitido.');
        }

        return id;
    }
}
