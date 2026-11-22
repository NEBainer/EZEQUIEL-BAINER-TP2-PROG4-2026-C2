import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { PublicacionesModule } from './publicaciones/publicaciones.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ImagenesModule } from './imagenes/imagenes.module.js';
import { ComentariosModule } from './comentarios/comentarios.module.js';
import { EstadisticasModule } from './estadisticas/estadisticas.module.js';

@Module({
  imports: [
    // Primero: carga el .env en process.env para que el resto pueda leerlo
    ConfigModule.forRoot(),
    // Conexión global a la base (local en desarrollo, Atlas en el deploy)
    MongooseModule.forRoot(process.env.MONGO_URI || ''),
    UsuariosModule,
    PublicacionesModule,
    AuthModule,
    ImagenesModule,
    ComentariosModule,
    EstadisticasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
