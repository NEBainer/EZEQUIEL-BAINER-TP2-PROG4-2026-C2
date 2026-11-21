import { IsIn } from 'class-validator';
import { CrearUsuarioDto } from './crear-usuario.dto.js';

// Alta de usuarios desde el panel de administración: los mismos datos que el registro, más el perfil.
// Hereda (extends) todos los campos y validaciones de CrearUsuarioDto y solo agrega "perfil".
// El perfil está SOLO acá: en el registro público el whitelist lo descarta, así nadie se registra como administrador.
export class CrearUsuarioAdminDto extends CrearUsuarioDto {
  @IsIn(['usuario', 'administrador'], { message: 'El perfil debe ser "usuario" o "administrador"' })
  perfil: string;
}
