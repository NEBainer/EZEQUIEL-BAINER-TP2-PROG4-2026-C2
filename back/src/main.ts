import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Valida todos los DTOs antes de llegar al controller. Si algo no cumple, responde 400.
  // whitelist: descarta los campos que no están en el DTO (ej.: alguien que mande perfil "administrador")
  // transform: convierte los datos a los tipos del DTO (en una URL todo llega como texto)
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Solo el front (localhost:4200 en desarrollo, la URL de Render en el deploy) puede leer las respuestas desde el navegador.
  // Sin credentials: el token viaja en el header Authorization, no en cookies (D-04).
  app.enableCors({ origin: process.env.FRONT_URL || '' });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
