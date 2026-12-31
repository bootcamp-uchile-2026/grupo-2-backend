import { RequestValidationPipe } from './common/pipes/request-validation.pipe';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from 'nestjs-pino';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });
  app.disable('x-powered-by');
  app.useLogger(app.get(Logger));
  const configService = app.get(ConfigService);

  const trustedProxies = configService
    .get<string>('TRUST_PROXY', '')
    .split(',')
    .map((proxy) => proxy.trim())
    .filter(Boolean);

  if (trustedProxies.length > 0) {
    app.set('trust proxy', trustedProxies);
  }

  app.use(cookieParser());

  app.enableCors({
    origin: configService
      .get<string>('CORS_ORIGINS', '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    credentials: true,
    exposedHeaders: ['x-request-id'],
  });

  app.useGlobalPipes(
    new RequestValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new GlobalExceptionFilter());
  const packageInfo = JSON.parse(readFileSync(join(__dirname, '../package.json'), 'utf8')) as { version: string };
  const config = new DocumentBuilder()
    .setTitle('BuenOrigen API')
    .setDescription('Backend API for BuenOrigen')
    .setVersion(packageInfo.version)
    .addBearerAuth()
    .addCookieAuth('access_token')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(Number(configService.get<string>('PORT', '3000')));
}

bootstrap().catch((error: unknown) => {
  console.error('No se pudo iniciar la aplicación:', error instanceof Error ? error.name : 'UnknownError');
  process.exitCode = 1;
});
