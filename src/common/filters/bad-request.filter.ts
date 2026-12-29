import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Response } from 'express';
import { InvalidCurrentPasswordError } from '../errors/invalid-current-password.error';

@Catch(InvalidCurrentPasswordError)
export class BadRequestFilter implements ExceptionFilter {

    catch(exception: Error, host: ArgumentsHost) {
        const response = host.switchToHttp().getResponse<Response>();

        response.status(400).json({
            statusCode: 400,
            message: exception.message,
        });
    }
}
