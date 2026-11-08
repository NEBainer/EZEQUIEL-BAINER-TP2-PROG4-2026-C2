import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ collection: 'Publicaciones' })
export class Publicacion {
  // Relación con el usuario que publicó: se guarda solo su id
  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  autor: Types.ObjectId;

  @Prop({ required: true })
  titulo: string;

  @Prop({ required: true })
  mensaje: string;

  // Solo la URL de la imagen subida a Cloudinary
  @Prop()
  imagen: string;

  // Quiénes dieron me gusta: permite controlar que sea uno solo por usuario
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Usuario' }], default: [] })
  likes: Types.ObjectId[];

  // Cuántos me gusta tiene: permite ordenar por cantidad. Se actualiza junto con likes.
  @Prop({ default: 0 })
  cantidadLikes: number;

  // Baja lógica: una publicación eliminada queda en false, no se borra
  @Prop({ default: true })
  activa: boolean;

  @Prop({ default: Date.now })
  fecha: Date;
}

export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);
