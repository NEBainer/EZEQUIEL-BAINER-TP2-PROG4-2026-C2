import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'Usuarios' }) // le da las características de Mongo a esta clase
export class Usuario {
  @Prop({ required: true })
  nombre: string;

  @Prop({ required: true })
  apellido: string;

  // Correo y nombre de usuario son únicos: se puede iniciar sesión con cualquiera de los dos
  @Prop({ required: true, unique: true })
  correo: string;

  @Prop({ required: true, unique: true })
  nombreUsuario: string;

  // Se guarda el hash de bcrypt, nunca la contraseña original
  @Prop({ required: true })
  contrasena: string;

  @Prop({ required: true })
  fechaNacimiento: Date;

  @Prop()
  descripcion: string;

  // Solo la URL de la imagen subida a Cloudinary
  @Prop()
  imagenPerfil: string;

  @Prop({ enum: ['usuario', 'administrador'], default: 'usuario' })
  perfil: string;

  // Baja lógica: un usuario deshabilitado queda en false, no se borra
  @Prop({ default: true })
  activo: boolean;
}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);
