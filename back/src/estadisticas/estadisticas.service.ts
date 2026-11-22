import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion } from '../publicaciones/entities/publicacion.entity.js';
import { Comentario } from '../comentarios/entities/comentario.entity.js';
import { LapsoDto } from './dto/lapso.dto.js';

// Formato común de todas las estadísticas: el front arma cualquier gráfico con esto
export interface Dato {
  etiqueta: string;
  cantidad: number;
}

// Los días se cuentan con la hora de Argentina, no con la del servidor (que usa UTC)
const ZONA_HORARIA = 'America/Argentina/Buenos_Aires';

// Solo cuenta: no modifica nada. Cada consulta es un aggregate (D-16), una lista de pasos
// en la que cada paso recibe lo que dejó el anterior.
@Injectable()
export class EstadisticasService {
  constructor(
    @InjectModel(Publicacion.name) private publicacionModel: Model<Publicacion>,
    @InjectModel(Comentario.name) private comentarioModel: Model<Comentario>,
  ) {}

  // Cantidad de publicaciones activas de cada usuario, de la que más tiene a la que menos
  async publicacionesPorUsuario(lapso: LapsoDto): Promise<Dato[]> {
    const { inicio, fin } = this.convertirLapso(lapso);

    return this.publicacionModel.aggregate<Dato>([
      // 1. Filtra, igual que el objeto de un find
      { $match: { activa: true, fecha: { $gte: inicio, $lte: fin } } },
      // 2. Junta las publicaciones del mismo autor y suma 1 por cada una
      { $group: { _id: '$autor', cantidad: { $sum: 1 } } },
      // 3. Trae el usuario de la colección Usuarios (como un populate). Siempre devuelve una lista
      { $lookup: { from: 'Usuarios', localField: '_id', foreignField: '_id', as: 'usuario' } },
      // 4. Deja solo lo que usa el front; $first saca el único usuario de esa lista
      { $project: { _id: 0, etiqueta: { $first: '$usuario.nombreUsuario' }, cantidad: 1 } },
      { $sort: { cantidad: -1, etiqueta: 1 } },
    ]);
  }

  // Cantidad de comentarios de cada día del lapso, incluidos los días sin comentarios (para la línea)
  async comentariosPorDia(lapso: LapsoDto): Promise<Dato[]> {
    const { inicio, fin } = this.convertirLapso(lapso);

    const porDia = await this.comentarioModel.aggregate<Dato>([
      { $match: { fecha: { $gte: inicio, $lte: fin } } },
      // Solo los comentarios que se siguen viendo: los de publicaciones dadas de baja no cuentan
      { $lookup: { from: 'Publicaciones', localField: 'publicacion', foreignField: '_id', as: 'publicacion' } },
      { $match: { 'publicacion.activa': true } },
      // Agrupa por el día (texto AAAA-MM-DD) en el que se escribió cada comentario
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$fecha', timezone: ZONA_HORARIA } },
          cantidad: { $sum: 1 },
        },
      },
      { $project: { _id: 0, etiqueta: '$_id', cantidad: 1 } },
    ]);

    // La base solo devuelve los días que tienen comentarios: se completan los demás con 0
    const cantidades = new Map(porDia.map((dato) => [dato.etiqueta, dato.cantidad]));
    const dias: Dato[] = [];
    const dia = new Date(`${lapso.desde}T00:00:00Z`);
    const ultimo = new Date(`${lapso.hasta}T00:00:00Z`);
    while (dia <= ultimo) {
      const etiqueta = dia.toISOString().slice(0, 10);
      dias.push({ etiqueta, cantidad: cantidades.get(etiqueta) ?? 0 });
      dia.setUTCDate(dia.getUTCDate() + 1);
    }
    return dias;
  }

  // Las 10 publicaciones activas con más comentarios en el lapso (más porciones no se leen en la torta)
  async comentariosPorPublicacion(lapso: LapsoDto): Promise<Dato[]> {
    const { inicio, fin } = this.convertirLapso(lapso);

    return this.comentarioModel.aggregate<Dato>([
      { $match: { fecha: { $gte: inicio, $lte: fin } } },
      // Primero se cuenta y después se busca el título: así el $lookup se hace una vez por publicación
      { $group: { _id: '$publicacion', cantidad: { $sum: 1 } } },
      { $lookup: { from: 'Publicaciones', localField: '_id', foreignField: '_id', as: 'publicacion' } },
      { $match: { 'publicacion.activa': true } },
      { $project: { _id: 0, etiqueta: { $first: '$publicacion.titulo' }, cantidad: 1 } },
      { $sort: { cantidad: -1, etiqueta: 1 } },
      { $limit: 10 },
    ]);
  }

  // Pasa los textos AAAA-MM-DD a fechas: desde el primer instante de "desde" hasta el último de "hasta"
  private convertirLapso(lapso: LapsoDto) {
    // -03:00 es la hora de Argentina: si no, el día empezaría y terminaría 3 horas antes
    const inicio = new Date(`${lapso.desde}T00:00:00.000-03:00`);
    const fin = new Date(`${lapso.hasta}T23:59:59.999-03:00`);

    // Compara dos campos entre sí, algo que el DTO no puede hacer
    if (inicio > fin) {
      throw new BadRequestException('La fecha desde no puede ser posterior a la fecha hasta');
    }
    return { inicio, fin };
  }
}
