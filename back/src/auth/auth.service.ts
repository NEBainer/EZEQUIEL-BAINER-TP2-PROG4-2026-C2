import { Injectable, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { ImagenesService } from '../imagenes/imagenes.service.js';
import { CrearUsuarioDto } from '../usuarios/dto/crear-usuario.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly imagenesService: ImagenesService,
  ) {}

  async registro(datos: CrearUsuarioDto, archivo?: Express.Multer.File) {
    // 1. Primero se revisa que no exista, así no se sube una imagen que no se va a usar
    await this.usuariosService.verificarDisponible(datos.correo, datos.nombreUsuario);

    // 2. La imagen de perfil es opcional
    let urlImagen: string | undefined;
    if (archivo) {
      urlImagen = await this.imagenesService.subirImagen(archivo, 'perfiles');
    }

    // 3. Se guarda con la contraseña hasheada y se devuelve sin ella
    return this.usuariosService.crear(datos, urlImagen);
  }

  async login(datos: IniciarSesionDto) {
    const usuario = await this.usuariosService.buscarPorCorreoOUsuario(datos.correoOUsuario);

    // compare hashea lo que escribió el usuario con la sal guardada en el hash y compara los resultados
    const contrasenaCorrecta =
      usuario !== null && (await bcrypt.compare(datos.contrasena, usuario.contrasena));

    // Mismo mensaje para los dos casos: así no se revela qué correos o usuarios existen
    if (!contrasenaCorrecta) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    return this.usuariosService.quitarContrasena(usuario);
  }
}
