import { Module } from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';
import { UsuariosController } from './usuarios.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Usuario, UsuarioSchema } from './entities/usuario.entity.js';
import { ImagenesModule } from '../imagenes/imagenes.module.js';

@Module({
  imports: [
    // Para subir la foto de perfil a Cloudinary al dar de alta un usuario (registro o panel de administración)
    ImagenesModule,
    // Registra la colección de usuarios para poder inyectar su modelo en el service
    MongooseModule.forFeature([
      {
        name: Usuario.name, // "Usuario"
        schema: UsuarioSchema,
      },
    ]),
  ],
  controllers: [UsuariosController],
  providers: [UsuariosService],
  // Se comparte para que auth pueda crear y buscar usuarios
  exports: [UsuariosService],
})
export class UsuariosModule {}
