import { Injectable } from '@nestjs/common';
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
}
