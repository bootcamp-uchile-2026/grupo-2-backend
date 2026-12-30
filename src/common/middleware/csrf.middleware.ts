import { ForbiddenException, Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {

    constructor(private readonly configService: ConfigService) { }

    use(req: Request, _res: Response, next: NextFunction) {

        const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

        if (safeMethods.includes(req.method)) {
            return next();
        }

        const webAuthRoutes = ['/auth/login/web', '/auth/google/web'];
        const path = req.originalUrl.split('?')[0].replace(/\/+$/, '').toLowerCase();
        const usesCookie = Boolean(req.cookies?.access_token);

        if (!usesCookie && !webAuthRoutes.includes(path)) {
            return next();
        }

        const allowedOrigins = this.configService.get<string>('CORS_ORIGINS', '')
            .split(',').map(origin => origin.trim()).filter(Boolean);

        const origin = req.get('Origin');

        if (!origin || !allowedOrigins.includes(origin)) {
            throw new ForbiddenException('Origen de solicitud no autorizado');
        }

        next();
    }
}