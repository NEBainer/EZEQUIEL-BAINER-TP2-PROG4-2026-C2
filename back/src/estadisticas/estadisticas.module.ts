import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EstadisticasController } from './estadisticas.controller.js';
import { EstadisticasService } from './estadisticas.service.js';
import { Publicacion, PublicacionSchema } from '../publicaciones/entities/publicacion.entity.js';
import { Comentario, ComentarioSchema } from '../comentarios/entities/comentario.entity.js';

@Module({
  imports: [
    // Solo lee: registra las colecciones que cuenta para poder inyectar sus modelos en el service
    MongooseModule.forFeature([
      { name: Publicacion.name, schema: PublicacionSchema },
      { name: Comentario.name, schema: ComentarioSchema },
    ]),
  ],
  controllers: [EstadisticasController],
  providers: [EstadisticasService],
})
export class EstadisticasModule {}
