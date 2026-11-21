import { IsMongoId } from 'class-validator';

// Valida el :id de la URL, para responder 400 si no tiene formato de id de Mongo
export class IdUsuarioDto {
  @IsMongoId({ message: 'El id del usuario no es válido' })
  id: string;
}
