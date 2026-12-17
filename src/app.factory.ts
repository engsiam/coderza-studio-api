import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter, NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/http';

/**
 * Single bootstrap used by both the local server (main.ts) and the
 * Vercel serverless handler (serverless.ts) so behaviour never diverges.
 */
export async function createApp(
  expressInstance?: express.Express,
): Promise<NestExpressApplication> {
  const app = expressInstance
    ? await NestFactory.create<NestExpressApplication>(
        AppModule,
        new ExpressAdapter(expressInstance),
        { logger: ['log', 'warn', 'error'] },
      )
    : await NestFactory.create<NestExpressApplication>(AppModule, {
        logger: ['log', 'warn', 'error'],
      });

  app.use(helmet({ contentSecurityPolicy: false }));
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? '*',
    credentials: true,
  });
  app.setGlobalPrefix('api', {
    exclude: [{ path: '/', method: RequestMethod.GET }],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Coderza Studio API')
    .setDescription(
      'Digital-studio project & client management backend — JWT auth with refresh rotation, ' +
        'RBAC (admin/manager/member/client), projects, tasks, clients, notifications, uploads. ' +
        'Demo login: admin@coderza.demo / Admin@123. Built by Md. Shohrab Hossain, INFINISOFT TECHNOLOGY.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  await app.init();
  return app;
}
