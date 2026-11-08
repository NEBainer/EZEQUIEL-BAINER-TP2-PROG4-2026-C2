import { Type } from 'class-transformer';
import { IsIn, IsInt, IsMongoId, IsOptional, Max, Min } from 'class-validator';

// Parámetros de la URL del listado: GET /publicaciones?orden=likes&autor=...&offset=0&limit=10
export class ListarPublicacionesDto {
  @IsOptional()
  @IsIn(['fecha', 'likes'], { message: 'El orden tiene que ser fecha o likes' })
  orden: 'fecha' | 'likes' = 'fecha';

  // Si viene, trae solo las publicaciones de ese usuario
  @IsOptional()
  @IsMongoId({ message: 'El autor no es un id válido' })
  autor?: string;

  // @Type convierte a número: en la URL todo llega como texto
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'offset tiene que ser un número entero' })
  @Min(0, { message: 'offset no puede ser negativo' })
  offset: number = 0;

  // Con tope, para que nadie pueda pedir todas las publicaciones de una sola vez
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit tiene que ser un número entero' })
  @Min(1, { message: 'limit tiene que ser al menos 1' })
  @Max(50, { message: 'limit puede ser como máximo 50' })
  limit: number = 10;
}
