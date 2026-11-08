import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Valida todos los DTOs antes de llegar al controller. Si algo no cumple, responde 400.
  // whitelist: descarta los campos que no están en el DTO (ej.: alguien que mande perfil "administrador")
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
