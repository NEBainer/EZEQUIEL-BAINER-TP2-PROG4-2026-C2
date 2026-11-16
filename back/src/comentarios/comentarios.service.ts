import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comentario } from './entities/comentario.entity.js';
import { CrearComentarioDto } from './dto/crear-comentario.dto.js';
import { EditarComentarioDto } from './dto/editar-comentario.dto.js';
import { ListarComentariosDto } from './dto/listar-comentarios.dto.js';
import { PublicacionesService } from '../publicaciones/publicaciones.service.js';

@Injectable()
export class ComentariosService {
  constructor(
    @InjectModel(Comentario.name) private comentarioModel: Model<Comentario>,
    private readonly publicacionesService: PublicacionesService,
  ) {}

  // autorId viene del token: el cliente no puede elegir a nombre de quién comenta
  async crear(datos: CrearComentarioDto, autorId: string) {
    // 404 si la publicación no existe o está dada de baja
    await this.publicacionesService.buscarActiva(datos.publicacion);

    const comentario = new this.comentarioModel({
      publicacion: new Types.ObjectId(datos.publicacion),
      autor: new Types.ObjectId(autorId),
      mensaje: datos.mensaje,
    });
    await comentario.save();
    // Se devuelve con el autor completo, igual que en el listado
    return comentario.populate('autor', 'nombreUsuario imagenPerfil');
  }

  // Los más recientes primero, de a pocos (el front pide más con "cargar más")
  async listar(filtros: ListarComentariosDto) {
    await this.publicacionesService.buscarActiva(filtros.publicacion);

    const condicion = { publicacion: new Types.ObjectId(filtros.publicacion) };
    const comentarios = await this.comentarioModel
      .find(condicion)
      .sort({ fecha: -1 })
      .skip(filtros.offset)
      .limit(filtros.limit)
      .populate('autor', 'nombreUsuario imagenPerfil');
    const total = await this.comentarioModel.countDocuments(condicion);

    return { comentarios, total };
  }

  // Solo el autor puede editar su comentario; queda marcado como modificado
  async editar(id: string, datos: EditarComentarioDto, usuarioId: string) {
    const comentario = await this.comentarioModel.findById(id);
    if (!comentario) {
      throw new NotFoundException('El comentario no existe');
    }
    if (comentario.autor.toString() !== usuarioId) {
      // 403 y no 401: sabemos quién es, pero no es su comentario
      throw new ForbiddenException('Solo podés editar tus propios comentarios');
    }

    // findById + save (y no findByIdAndUpdate) para devolver la versión ya modificada
    comentario.mensaje = datos.mensaje;
    comentario.modificado = true;
    await comentario.save();
    return comentario.populate('autor', 'nombreUsuario imagenPerfil');
  }
}
