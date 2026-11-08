import { IsMongoId } from 'class-validator';

// Valida el :id de la URL, para responder 400 si no tiene formato de id de Mongo
export class IdPublicacionDto {
  @IsMongoId({ message: 'El id de la publicación no es válido' })
  id: string;
}
