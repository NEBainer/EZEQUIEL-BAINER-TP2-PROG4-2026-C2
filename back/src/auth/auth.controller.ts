import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthService } from './auth.service.js';
import { CrearUsuarioDto } from '../usuarios/dto/crear-usuario.dto.js';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto.js';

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
}
