import { Module } from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service.js';
import { PublicacionesController } from './publicaciones.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Publicacion, PublicacionSchema } from './entities/publicacion.entity.js';
import { ImagenesModule } from '../imagenes/imagenes.module.js';

@Module({
  imports: [
    // Registra la colección de publicaciones para poder inyectar su modelo en el service
    MongooseModule.forFeature([
      {
        name: Publicacion.name, // "Publicacion"
        schema: PublicacionSchema,
      },
    ]),
    // Trae ImagenesService para subir la imagen de cada publicación
    ImagenesModule,
  ],
  controllers: [PublicacionesController],
  providers: [PublicacionesService],
  // Se comparte para que comentarios pueda verificar que la publicación existe
  exports: [PublicacionesService],
})
export class PublicacionesModule {}
