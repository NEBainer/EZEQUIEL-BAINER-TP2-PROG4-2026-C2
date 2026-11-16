import { Type } from 'class-transformer';
import { IsInt, IsMongoId, IsOptional, Max, Min } from 'class-validator';

// Parámetros de la URL: GET /comentarios?publicacion=...&offset=0&limit=5
export class ListarComentariosDto {
  @IsMongoId({ message: 'La publicación no es válida' })
  publicacion: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'offset tiene que ser un número entero' })
  @Min(0, { message: 'offset no puede ser negativo' })
  offset: number = 0;

  // Pocos por defecto: el front suma más con "cargar más"
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit tiene que ser un número entero' })
  @Min(1, { message: 'limit tiene que ser al menos 1' })
  @Max(50, { message: 'limit puede ser como máximo 50' })
  limit: number = 5;
}
