import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { STATUS_CODES } from 'node:http';
import { randomUUID } from 'node:crypto';
import { ErrorResponseDto } from '../../dto/error-response.dto';

import { InvalidCurrentPasswordError } from '../errors/invalid-current-password.error';
import { DuplicateEmailError } from '../errors/duplicate-email.error';
import { FavoriteAlreadyExistsError } from '../errors/favorite-already-exists.error';
import { EmptyCartError } from '../errors/empty-cart.error';
import { InsufficientStockError } from '../errors/insufficient-stock.error';
import { InsufficientGreenPointsError } from '../errors/insufficient-green-points.error';
import { CheckoutTotalChangedError } from '../errors/checkout-total-changed.error';
import { InvalidOrderStatusError } from '../errors/invalid-order-status.error';
import { ReviewAlreadyExistsError } from '../errors/review-already-exists.error';
import { ReviewNotAllowedError } from '../errors/review-not-allowed.error';
import { InvalidReturnError } from '../errors/invalid-return.error';
import { InvalidReturnStatusError } from '../errors/invalid-return-status.error';
import { InvalidProductError } from '../errors/invalid-product.error';

import { CustomerNotFoundError } from '../errors/customer-not-found.error';
import { ProducerNotFoundError } from '../errors/producer-not-found.error';
import { ProductNotFoundError } from '../errors/product-not-found.error';
import { ArticleNotFoundError } from '../errors/article-not-found.error';
import { CategoryNotFoundError } from '../errors/category-not-found.error';
import { FavoriteNotFoundError } from '../errors/favorite-not-found.error';
import { CartNotFoundError } from '../errors/cart-not-found.error';
import { CartItemNotFoundError } from '../errors/cart-item-not-found.error';
import { AddressNotFoundError } from '../errors/address-not-found.error';
import { OrderNotFoundError } from '../errors/order-not-found.error';
import { OrderItemNotFoundError } from '../errors/order-item-not-found.error';
import { ReviewNotFoundError } from '../errors/review-not-found.error';
import { ReturnNotFoundError } from '../errors/return-not-found.error';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {

    private readonly logger = new Logger(GlobalExceptionFilter.name);

    private readonly notFoundErrors = [
        CustomerNotFoundError, ProducerNotFoundError, ProductNotFoundError,
        ArticleNotFoundError, CategoryNotFoundError, FavoriteNotFoundError,
        CartNotFoundError, CartItemNotFoundError, AddressNotFoundError,
        OrderNotFoundError, OrderItemNotFoundError, ReviewNotFoundError,
        ReturnNotFoundError,
    ];

    private readonly badRequestErrors = [
        InvalidCurrentPasswordError,
        ReviewNotAllowedError,
        InvalidReturnError,
        InvalidProductError,
    ];

    private readonly conflictErrors = [
        DuplicateEmailError, FavoriteAlreadyExistsError, EmptyCartError,
        InsufficientStockError, InsufficientGreenPointsError,
        CheckoutTotalChangedError, InvalidOrderStatusError,
        ReviewAlreadyExistsError,
        InvalidReturnStatusError,
    ];

    catch(exception: unknown, host: ArgumentsHost): void {

        const context = host.switchToHttp();
        const request = context.getRequest<Request>();
        const response = context.getResponse<Response>();

        const header = request.headers['x-request-id'];
        const requestId = typeof header === 'string' && /^[\w-]{1,64}$/.test(header)
            ? header : randomUUID();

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

                    if (typeof value === 'string' ||
                        (Array.isArray(value) && value.every(item => typeof item === 'string'))) {
                        message = value;
                    }
                }
            } else if (statusCode === 503) {
                message = 'Servicio temporalmente no disponible.';
            }

        } else if (this.badRequestErrors.some(type => exception instanceof type)) {

            statusCode = 400;
            message = (exception as Error).message;

        } else if (this.notFoundErrors.some(type => exception instanceof type)) {

            statusCode = 404;
            message = (exception as Error).message;

        } else if (this.conflictErrors.some(type => exception instanceof type)) {

            statusCode = 409;
            message = (exception as Error).message;

        } else if (exception instanceof QueryFailedError) {

            const error = exception.driverError;

            if (error.code === '23505') {

                statusCode = 409;
                message = 'El registro ya existe.';

                if (error.constraint === 'users_email_key') {
                    message = new DuplicateEmailError().message;
                } else if (error.constraint === 'favorites_pkey') {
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
