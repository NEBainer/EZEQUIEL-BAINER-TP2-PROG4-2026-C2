import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { CrearUsuarioDto } from './dto/crear-usuario.dto.js';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto.js';
import { EditarPerfilDto } from './dto/editar-perfil.dto.js';
import { Usuario } from './entities/usuario.entity.js';
import { ImagenesService } from '../imagenes/imagenes.service.js';

// Un usuario tal como lo devuelve Mongoose (con _id y métodos como toObject)
type UsuarioDocumento = HydratedDocument<Usuario>;

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name) private usuarioModel: Model<Usuario>,
    private readonly imagenesService: ImagenesService,
  ) {}

  // Alta completa de un usuario: la usan el registro público y el alta desde el panel de administración.
  // En el registro "datos" no trae perfil (queda "usuario" por defecto); en el alta del admin sí.
  async registrar(datos: CrearUsuarioDto, archivo?: Express.Multer.File) {
    // 1. Primero se revisa que no exista, así no se sube una imagen que no se va a usar
    await this.verificarDisponible(datos.correo, datos.nombreUsuario);

    // 2. La imagen de perfil es opcional
    let urlImagen: string | undefined;
    if (archivo) {
      urlImagen = await this.imagenesService.subirImagen(archivo, 'perfiles');
    }

    // 3. Se guarda con la contraseña hasheada y se devuelve sin ella
    return this.crear(datos, urlImagen);
  }

  // Corta con 400 si el correo o el nombre de usuario ya están en uso
  async verificarDisponible(correo: string, nombreUsuario: string) {
    if (await this.usuarioModel.findOne({ correo })) {
      throw new BadRequestException('El correo ya está registrado');
    }
    if (await this.usuarioModel.findOne({ nombreUsuario })) {
      throw new BadRequestException('El nombre de usuario ya está en uso');
    }
  }

  // Guarda un usuario nuevo con la contraseña hasheada. Lo usan el registro y, más adelante, el panel de administración.
  async crear(datos: CrearUsuarioDto, urlImagen?: string) {
    // bcrypt genera el hash con una sal aleatoria; 10 es la cantidad de rondas (más rondas = más lento de atacar)
    const contrasenaHasheada = await bcrypt.hash(datos.contrasena, 10);

    const usuario = new this.usuarioModel({
      ...datos,
      contrasena: contrasenaHasheada,
      imagenPerfil: urlImagen,
    });
    const usuarioGuardado = await usuario.save();
    return this.quitarContrasena(usuarioGuardado);
  }

  // Para el panel de administración: todos los usuarios (activos y deshabilitados), sin contraseña.
  // select('-contrasena') le pide a Mongo que no la traiga: ni siquiera llega al servidor.
  async listar() {
    return this.usuarioModel.find().select('-contrasena').sort({ nombreUsuario: 1 });
  }

  // Baja lógica: el usuario no se borra, queda con activo: false y ya no puede iniciar sesión
  async deshabilitar(id: string, idAdministrador: string) {
    // Si el administrador se deshabilitara a sí mismo, podría quedar sin nadie que administre
    if (id === idAdministrador) {
      throw new BadRequestException('No podés deshabilitar tu propio usuario');
    }
    return this.cambiarActivo(id, false);
  }

  // Alta lógica: vuelve a poder iniciar sesión
  async rehabilitar(id: string) {
    return this.cambiarActivo(id, true);
  }

  private async cambiarActivo(id: string, activo: boolean) {
    const usuario = await this.usuarioModel.findByIdAndUpdate(id, { activo }, { returnDocument: 'after' });
    if (!usuario) {
      throw new NotFoundException('El usuario no existe');
    }
    return this.quitarContrasena(usuario);
  }

  // Para autorizar: el usuario del token, con sus datos actuales (o null si ya no existe)
  async buscarPorId(id: string) {
    return this.usuarioModel.findById(id);
  }

  // El usuario edita su propio perfil: el id llega desde el token, nunca desde el body o la URL
  async editarPerfil(id: string, datos: EditarPerfilDto) {
    // Sin returnDocument: 'after', Mongoose devolvería la versión anterior al cambio
    const usuario = await this.usuarioModel.findByIdAndUpdate(id, datos, { returnDocument: 'after' });
    if (!usuario) {
      throw new NotFoundException('El usuario no existe');
    }
    return this.quitarContrasena(usuario);
  }

  // Para el login: busca primero por correo y, si no encuentra, por nombre de usuario.
  // Devuelve el documento completo (con el hash) porque el login lo necesita para comparar.
  async buscarPorCorreoOUsuario(correoOUsuario: string) {
    const porCorreo = await this.usuarioModel.findOne({ correo: correoOUsuario });
    if (porCorreo) {
      return porCorreo;
    }
    return this.usuarioModel.findOne({ nombreUsuario: correoOUsuario });
  }

  // Toda respuesta con datos de un usuario pasa por acá: nunca se devuelve la contraseña, aunque esté hasheada
  quitarContrasena(usuario: UsuarioDocumento) {
    const { contrasena, ...usuarioSinContrasena } = usuario.toObject();
    return usuarioSinContrasena;
  }

  create(crearUsuarioDto: CrearUsuarioDto) {
    return 'This action adds a new usuario';
  }

  findAll() {
    return `This action returns all usuarios`;
  }

  findOne(id: number) {
    return `This action returns a #${id} usuario`;
  }

  update(id: number, actualizarUsuarioDto: ActualizarUsuarioDto) {
    return `This action updates a #${id} usuario`;
  }

  remove(id: number) {
    return `This action removes a #${id} usuario`;
  }
}
