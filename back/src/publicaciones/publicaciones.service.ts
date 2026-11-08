import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { Publicacion } from './entities/publicacion.entity.js';
import { ImagenesService } from '../imagenes/imagenes.service.js';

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

  findAll() {
    return `This action returns all publicaciones`;
  }

  findOne(id: number) {
    return `This action returns a #${id} publicacion`;
  }

  remove(id: number) {
    return `This action removes a #${id} publicacion`;
  }
}
