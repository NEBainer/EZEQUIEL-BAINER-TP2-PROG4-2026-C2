import { IsMongoId, IsNotEmpty, IsString, MaxLength } from 'class-validator';

// Datos para comentar. El autor no va: sale del token.
export class CrearComentarioDto {
  @IsMongoId({ message: 'La publicación no es válida' })
  publicacion: string;

  @IsString()
  @IsNotEmpty({ message: 'El comentario no puede estar vacío' })
  @MaxLength(500, { message: 'El comentario puede tener hasta 500 caracteres' })
  mensaje: string;
}
