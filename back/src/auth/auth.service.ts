import { Injectable, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { ImagenesService } from '../imagenes/imagenes.service.js';
import { CrearUsuarioDto } from '../usuarios/dto/crear-usuario.dto.js';
import type { PayloadToken } from './token.guard.js';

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

    // 3. Se guarda con la contraseña hasheada y se devuelve sin ella, junto con su token
    const usuario = await this.usuariosService.crear(datos, urlImagen);
    return { usuario, token: this.generarToken(usuario) };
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

    const usuarioSinContrasena = this.usuariosService.quitarContrasena(usuario);
    return { usuario: usuarioSinContrasena, token: this.generarToken(usuarioSinContrasena) };
  }

  // El guard ya verificó el token. Se devuelven los datos ACTUALES del usuario (por si cambió algo).
  async autorizar(datosToken: PayloadToken) {
    const usuario = await this.usuariosService.buscarPorId(datosToken.id);
    if (!usuario) {
      throw new UnauthorizedException('La sesión ya no es válida');
    }
    return this.usuariosService.quitarContrasena(usuario);
  }

  // El guard ya verificó que el token sigue vigente: se entrega uno nuevo con los mismos datos y 15 minutos más
  refrescar(datosToken: PayloadToken) {
    return { token: this.firmar(datosToken) };
  }

  private generarToken(usuario: { _id: Types.ObjectId; nombreUsuario: string; perfil: string }) {
    return this.firmar({
      id: usuario._id.toString(),
      nombreUsuario: usuario.nombreUsuario,
      perfil: usuario.perfil,
    });
  }

  private firmar(datos: PayloadToken) {
    // JWT trabaja con fechas en segundos, no en milisegundos
    const ahora = Math.floor(Date.now() / 1000);

    // El contenido del token se puede leer: solo datos necesarios y nunca la contraseña
    const payload = {
      id: datos.id,
      nombreUsuario: datos.nombreUsuario,
      perfil: datos.perfil,
      iat: ahora,
      exp: ahora + 60 * 15, // vence a los 15 minutos
    };

    return jwt.sign(payload, process.env.JWT_SECRETO || '');
  }
}
