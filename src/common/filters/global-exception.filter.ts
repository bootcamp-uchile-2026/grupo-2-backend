import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { STATUS_CODES } from 'node:http';
import { randomUUID } from 'node:crypto';
import { ErrorResponseDto } from '../../dto/error-response.dto';
import {
  BusinessRuleError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ServiceUnavailableError,
  InternalError,
} from '../errors/domain.error';

import { DuplicateEmailError } from '../errors/duplicate-email.error';
import { FavoriteAlreadyExistsError } from '../errors/favorite-already-exists.error';
import { ReviewAlreadyExistsError } from '../errors/review-already-exists.error';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    const header = request.headers['x-request-id'];
    const requestId = typeof header === 'string' && /^[\w-]{1,64}$/.test(header) ? header : randomUUID();

    if (response.headersSent) {
      return;
    }

    let statusCode = 500;
    let message: string | string[] = 'Error interno del servidor.';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body = exception.getResponse();

      if (statusCode < 500) {
        if (typeof body === 'string') {
          message = body;
        } else if ('message' in body) {
          const value = body.message;

          if (typeof value === 'string' || (Array.isArray(value) && value.every((item) => typeof item === 'string'))) {
            message = value;
          }
        }
      } else if (statusCode === 503) {
        message = 'Servicio temporalmente no disponible.';
      }
    } else if (exception instanceof BusinessRuleError) {
      statusCode = 400;
      message = exception.message;
    } else if (exception instanceof NotFoundError) {
      statusCode = 404;
      message = exception.message;
    } else if (exception instanceof ConflictError) {
      statusCode = 409;
      message = exception.message;
    } else if (exception instanceof UnauthorizedError) {
      statusCode = 401;
      message = exception.message;
    } else if (exception instanceof ForbiddenError) {
      statusCode = 403;
      message = exception.message;
    } else if (exception instanceof ServiceUnavailableError) {
      statusCode = 503;
      message = 'Servicio temporalmente no disponible.';
    } else if (exception instanceof InternalError) {
      statusCode = 500;
    } else if (exception instanceof QueryFailedError) {
      const error = exception.driverError as { code?: string; constraint?: string };

      if (error.code === '23505') {
        statusCode = 409;
        message = 'El registro ya existe.';

        if (error.constraint === 'UQ_97672ac88f789774dd47f7c8be3') {
          message = new DuplicateEmailError().message;
        } else if (error.constraint === 'PK_a8cc5694535f8b123449385c938') {
          message = new FavoriteAlreadyExistsError().message;
        } else if (error.constraint === 'uq_reviews_customer_product') {
          message = new ReviewAlreadyExistsError().message;
        }
      } else if (error.code === '22003') {
        statusCode = 400;
        message = 'Valor numérico fuera del rango permitido.';
      }
    }

    if (statusCode >= 500) {
      const type = exception instanceof Error ? exception.name : 'UnknownError';
      this.logger.error(`Error no controlado: ${type}. RequestId: ${requestId}`);
    }

    const body: ErrorResponseDto = {
      statusCode,
      message,
      error: STATUS_CODES[statusCode] ?? 'Error',
      requestId,
      timestamp: new Date().toISOString(),
      path: request.originalUrl.split('?')[0],
    };

    response.setHeader('x-request-id', requestId);
    response.status(statusCode).json(body);
  }
}
