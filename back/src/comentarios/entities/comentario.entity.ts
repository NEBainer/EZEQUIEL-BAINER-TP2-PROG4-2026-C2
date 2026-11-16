import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ collection: 'Comentarios' })
export class Comentario {
  // A qué publicación pertenece
  @Prop({ type: Types.ObjectId, ref: 'Publicacion', required: true })
  publicacion: Types.ObjectId;

  // Quién lo escribió: sale del token, nunca del cliente
  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  autor: Types.ObjectId;

  @Prop({ required: true })
  mensaje: string;

  // Pasa a true cuando el autor lo edita, para mostrar que fue modificado
  @Prop({ default: false })
  modificado: boolean;

  @Prop({ default: Date.now })
  fecha: Date;
}

export const ComentarioSchema = SchemaFactory.createForClass(Comentario);
