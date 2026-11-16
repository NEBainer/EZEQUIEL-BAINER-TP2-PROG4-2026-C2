import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ComentariosService } from './comentarios.service.js';
import { ComentariosController } from './comentarios.controller.js';
import { Comentario, ComentarioSchema } from './entities/comentario.entity.js';
import { PublicacionesModule } from '../publicaciones/publicaciones.module.js';

@Module({
  imports: [
    // Registra la colección de comentarios para poder inyectar su modelo en el service
    MongooseModule.forFeature([{ name: Comentario.name, schema: ComentarioSchema }]),
    // Trae PublicacionesService para verificar que la publicación existe y está activa
    PublicacionesModule,
  ],
  controllers: [ComentariosController],
  providers: [ComentariosService],
})
export class ComentariosModule {}
