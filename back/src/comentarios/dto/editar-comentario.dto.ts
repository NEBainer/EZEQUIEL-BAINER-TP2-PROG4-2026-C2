import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// Solo se puede cambiar el texto; "modificado" lo marca el servidor
export class EditarComentarioDto {
  @IsString()
  @IsNotEmpty({ message: 'El comentario no puede estar vacío' })
  @MaxLength(500, { message: 'El comentario puede tener hasta 500 caracteres' })
  mensaje: string;
}
