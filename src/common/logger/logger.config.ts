import { ConfigService } from '@nestjs/config';
import { Params } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';

export function loggerConfig(configService: ConfigService): Params {

    const isProduction = configService.get<string>('NODE_ENV') === 'production';
    const level = configService.get<string>('LOG_LEVEL', 'info');
    const logDir = configService.get<string>('LOG_DIR', './logs');

    return {
        pinoHttp: {
            level,
            genReqId: (req, res) => {
                const receivedId = req.headers['x-request-id'];
                const requestId = typeof receivedId === 'string' && /^[\w-]{1,64}$/.test(receivedId)
                    ? receivedId
                    : randomUUID();
                req.headers['x-request-id'] = requestId;
                res.setHeader('x-request-id', requestId);
                return requestId;
            },
            redact: [
                'req.headers.authorization',
                'req.headers.cookie',
                'res.headers["set-cookie"]',
                '*.password',
                '*.currentPassword',
                '*.newPassword',
                '*.passwordHash',
                '*.access_token',
                '*.idToken',
                '*.token',
            ],
            serializers: {
                err: () => ({ message: "Error durante el procesamiento de la solicitud" }),
                req: req => ({
                    id: req.id,
                    method: req.method,
                    url: req.url?.split('?')[0],
                }),
                res: res => ({
                    statusCode: res.statusCode,
                }),
            },
            customReceivedMessage: () => "request received",
            customLogLevel: (req, res, err) => {
                if (err || res.statusCode >= 500) return 'error';
                if (res.statusCode >= 400) return 'warn';
                return 'info';
            },
            transport: {
                targets: [
                    {
                        target: isProduction ? 'pino/file' : 'pino-pretty',
                        level,
                        options: isProduction
                            ? { destination: 1 }
                            : { colorize: true, singleLine: true },
                    },
                    {
                        target: 'pino-roll',
                        level,
                        options: {
                            file: `${logDir}/app`,
                            frequency: 'daily',
                            size: '10m',
                            mkdir: true,
                        },
                    },
                ],
            },
        },
    };
}
