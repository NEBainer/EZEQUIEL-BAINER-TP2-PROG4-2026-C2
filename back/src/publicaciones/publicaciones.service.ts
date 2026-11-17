import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { ListarPublicacionesDto } from './dto/listar-publicaciones.dto.js';
import { Publicacion } from './entities/publicacion.entity.js';
import { ImagenesService } from '../imagenes/imagenes.service.js';
import type { PayloadToken } from '../auth/token.guard.js';

@Injectable()
export class PublicacionesService {
  constructor(
    @InjectModel(Publicacion.name) private publicacionModel: Model<Publicacion>,
    private readonly imagenesService: ImagenesService,
  ) {}

  // autorId viene del token: el cliente no puede elegir a nombre de quién publica
  async crear(datos: CrearPublicacionDto, autorId: string, archivo?: Express.Multer.File) {
    // La imagen es opcional; en la base se guarda solo su URL
    let urlImagen: string | undefined;
    if (archivo) {
      urlImagen = await this.imagenesService.subirImagen(archivo, 'publicaciones');
    }

    const publicacion = new this.publicacionModel({
      ...datos,
      autor: new Types.ObjectId(autorId),
      imagen: urlImagen,
    });
    return publicacion.save();
  }

  async listar(filtros: ListarPublicacionesDto) {
    // Las dadas de baja nunca salen de la base; el autor solo se filtra si vino
    const condicion = {
      activa: true,
      ...(filtros.autor && { autor: new Types.ObjectId(filtros.autor) }),
    };

    // Por likes desempata la fecha: así el orden es siempre el mismo y no se repiten entre páginas
    const orden: Record<string, 1 | -1> =
      filtros.orden === 'likes' ? { cantidadLikes: -1, fecha: -1 } : { fecha: -1 };

    const publicaciones = await this.publicacionModel
      .find(condicion)
      .sort(orden) // primero ordena
      .skip(filtros.offset) // saltea las de páginas anteriores
      .limit(filtros.limit) // trae solo las de esta página
      .populate('autor', 'nombreUsuario imagenPerfil'); // cambia el id del autor por esos dos datos

    // El total hace falta para que el front sepa cuántas páginas hay
    const total = await this.publicacionModel.countDocuments(condicion);

    return { publicaciones, total };
  }

  // Una sola publicación (página de detalle), con los datos públicos de su autor
  async obtener(id: string) {
    const publicacion = await this.buscarActiva(id);
    return publicacion.populate('autor', 'nombreUsuario imagenPerfil');
  }

  // Baja lógica: solo el autor o un administrador pueden eliminarla
  async eliminar(id: string, usuario: PayloadToken) {
    const publicacion = await this.buscarActiva(id);

    const esAutor = publicacion.autor.toString() === usuario.id;
    const esAdministrador = usuario.perfil === 'administrador';
    if (!esAutor && !esAdministrador) {
      // 403 y no 401: sabemos quién es, pero no tiene permiso
      throw new ForbiddenException('No podés eliminar una publicación de otra persona');
    }

    publicacion.activa = false;
    await publicacion.save();
    return { mensaje: 'Publicación eliminada' };
  }

  // likes y cantidadLikes se actualizan siempre juntos, solo en estos dos métodos (D-10)
  async darLike(id: string, usuarioId: string) {
    const publicacion = await this.buscarActiva(id);

    if (this.yaDioLike(publicacion.likes, usuarioId)) {
      throw new BadRequestException('Ya le diste me gusta a esta publicación');
    }

    publicacion.likes.push(new Types.ObjectId(usuarioId));
    publicacion.cantidadLikes += 1;
    await publicacion.save();
    return { cantidadLikes: publicacion.cantidadLikes };
  }

  async quitarLike(id: string, usuarioId: string) {
    const publicacion = await this.buscarActiva(id);

    if (!this.yaDioLike(publicacion.likes, usuarioId)) {
      throw new BadRequestException('No le habías dado me gusta a esta publicación');
    }

    publicacion.likes = publicacion.likes.filter((like) => like.toString() !== usuarioId);
    publicacion.cantidadLikes -= 1;
    await publicacion.save();
    return { cantidadLikes: publicacion.cantidadLikes };
  }

  // Una publicación dada de baja no existe para quien la pide. También la usan los comentarios.
  async buscarActiva(id: string) {
    const publicacion = await this.publicacionModel.findOne({ _id: id, activa: true });
    if (!publicacion) {
      throw new NotFoundException('La publicación no existe');
    }
    return publicacion;
  }

  // Los ids son objetos: se comparan como texto
  private yaDioLike(likes: Types.ObjectId[], usuarioId: string) {
    return likes.some((like) => like.toString() === usuarioId);
  }
}
