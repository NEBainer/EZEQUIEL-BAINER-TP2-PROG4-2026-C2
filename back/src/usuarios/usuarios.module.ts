import { Module } from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';
import { UsuariosController } from './usuarios.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Usuario, UsuarioSchema } from './entities/usuario.entity.js';

@Module({
  imports: [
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
