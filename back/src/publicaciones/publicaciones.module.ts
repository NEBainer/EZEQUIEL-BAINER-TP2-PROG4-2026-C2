import { Module } from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service.js';
import { PublicacionesController } from './publicaciones.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Publicacion, PublicacionSchema } from './entities/publicacion.entity.js';

@Module({
  imports: [
    // Registra la colección de publicaciones para poder inyectar su modelo en el service
    MongooseModule.forFeature([
      {
        name: Publicacion.name, // "Publicacion"
        schema: PublicacionSchema,
      },
    ]),
  ],
  controllers: [PublicacionesController],
  providers: [PublicacionesService],
})
export class PublicacionesModule {}
