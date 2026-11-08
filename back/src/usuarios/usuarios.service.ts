import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { CrearUsuarioDto } from './dto/crear-usuario.dto.js';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto.js';
import { Usuario } from './entities/usuario.entity.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name) private usuarioModel: Model<Usuario>,
  ) {}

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

    // Se responde sin la contraseña, aunque esté hasheada
    const { contrasena, ...usuarioSinContrasena } = usuarioGuardado.toObject();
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
