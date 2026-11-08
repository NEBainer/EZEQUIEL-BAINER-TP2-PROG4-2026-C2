import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { ImagenesModule } from '../imagenes/imagenes.module.js';

@Module({
  // Trae los services que exportan esos módulos: UsuariosService e ImagenesService
  imports: [UsuariosModule, ImagenesModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
