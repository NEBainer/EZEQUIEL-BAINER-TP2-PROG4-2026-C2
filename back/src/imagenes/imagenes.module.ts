import { Module } from '@nestjs/common';
import { ImagenesService } from './imagenes.service.js';

@Module({
  providers: [ImagenesService],
  // Se comparte para que otros módulos (auth, publicaciones) puedan inyectarlo importando ImagenesModule
  exports: [ImagenesService],
})
export class ImagenesModule {}
