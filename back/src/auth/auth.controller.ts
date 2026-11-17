import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthService } from './auth.service.js';
import { CrearUsuarioDto } from '../usuarios/dto/crear-usuario.dto.js';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto.js';
import { TokenGuard } from './token.guard.js';
import type { RequestConUsuario } from './token.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Recibe el formulario como form-data: los campos de texto van al DTO y la imagen (máx. 2 MB) a "archivo"
  @Post('registro')
  @UseInterceptors(
    FileInterceptor('imagenPerfil', { limits: { fileSize: 2 * 1024 * 1024 } }),
  )
  registro(
    @Body() datos: CrearUsuarioDto,
    @UploadedFile() archivo?: Express.Multer.File,
  ) {
    return this.authService.registro(datos, archivo);
  }

  // El login no crea nada: responde 200 (Nest pone 201 por defecto en los POST)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() datos: IniciarSesionDto) {
    return this.authService.login(datos);
  }

  // Al abrir la app: ¿el token guardado sigue valiendo? 200 con los datos del usuario o 401 (lo da el guard)
  @Post('autorizar')
  @HttpCode(HttpStatus.OK)
  @UseGuards(TokenGuard)
  autorizar(@Req() req: RequestConUsuario) {
    return this.authService.autorizar(req.usuario);
  }

  // Extender la sesión: solo con un token vigente; devuelve uno nuevo con otros 15 minutos
  @Post('refrescar')
  @HttpCode(HttpStatus.OK)
  @UseGuards(TokenGuard)
  refrescar(@Req() req: RequestConUsuario) {
    return this.authService.refrescar(req.usuario);
  }
}
