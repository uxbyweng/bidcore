import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { AppModule } from './app.module.js';

async function bootstrap() {
  // NestExpressApplication um useStaticAssets nutzen zu können
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // dateien aus dem ordner public/ unter /app ausliefern
  const publicFolder = join(process.cwd(), 'public');
  app.useStaticAssets(publicFolder, { prefix: '/app' });

  const port = process.env.PORT ?? 4000;

  await app.listen(port);
  console.log(`BidCore API is running on http://localhost:${port}`);
}
await bootstrap();
