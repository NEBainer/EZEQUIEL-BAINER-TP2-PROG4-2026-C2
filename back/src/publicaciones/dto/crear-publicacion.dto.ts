import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// Datos que manda el usuario al publicar. No incluye el autor: sale del token, nunca del cliente.
export class CrearPublicacionDto {
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @MaxLength(100, { message: 'El título puede tener hasta 100 caracteres' })
  titulo: string;

  @IsString()
  @IsNotEmpty({ message: 'El mensaje es obligatorio' })
  @MaxLength(1000, { message: 'El mensaje puede tener hasta 1000 caracteres' })
  mensaje: string;
}
