import { PartialType } from '@nestjs/mapped-types';
import { CrearUsuarioDto } from './crear-usuario.dto.js';

// Mismos campos que al crear, pero todos opcionales
export class ActualizarUsuarioDto extends PartialType(CrearUsuarioDto) {}
