import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from 'nestjs-pino';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ResourceNotFoundFilter } from './common/filters/resource-not-found.filter';
import { ConflictFilter } from './common/filters/conflict.filter';
import { BadRequestFilter } from './common/filters/bad-request.filter';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });
  app.disable('x-powered-by');
  app.useLogger(app.get(Logger));
  const configService = app.get(ConfigService);

  const trustedProxies = configService.get<string>('TRUST_PROXY', '').split(',').map(proxy => proxy.trim()).filter(Boolean);

  if (trustedProxies.length > 0) {
    app.set('trust proxy', trustedProxies);
  }

  app.use(cookieParser());

  app.enableCors({
    origin: configService.get<string>('CORS_ORIGINS', '').split(',').map(origin => origin.trim()).filter(Boolean),
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(
    new ResourceNotFoundFilter(),
    new ConflictFilter(),
    new BadRequestFilter(),
  );
  const config = new DocumentBuilder()
    .setTitle('BuenOrigen API')
    .setDescription('Backend API for BuenOrigen')
    .setVersion('3.0.1')
    .addBearerAuth()
    .addCookieAuth('access_token')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
