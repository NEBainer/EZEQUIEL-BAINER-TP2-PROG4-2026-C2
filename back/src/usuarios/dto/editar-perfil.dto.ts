import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

// Datos que un usuario puede cambiar de su propio perfil: solo los más sencillos.
// Todo lo demás (correo, nombre de usuario, contraseña, perfil) no está acá, así que el whitelist lo descarta.
// Son opcionales porque es un PATCH: se manda solo lo que cambia.
export class EditarPerfilDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nombre?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  apellido?: string;

  // Puede quedar vacía: así el usuario puede borrar su descripción
  @IsOptional()
  @IsString()
  @MaxLength(200)
  descripcion?: string;
}
