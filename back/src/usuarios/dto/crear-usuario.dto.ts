import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

// Datos que se aceptan al crear un usuario (registro y, más adelante, alta desde el panel de administración).
// No incluye perfil ni imagen: el perfil lo decide el servidor y la imagen llega como archivo.
export class CrearUsuarioDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nombre: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  apellido: string;

  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  correo: string;

  @IsString()
  @MinLength(3)
  @MaxLength(20)
  nombreUsuario: string;

  // Mínimo 8 caracteres, con al menos una mayúscula y un número
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @Matches(/(?=.*[A-Z])(?=.*\d)/, {
    message: 'La contraseña debe tener al menos una mayúscula y un número',
  })
  contrasena: string;

  // Llega como texto (ej.: "1990-05-21") porque el formulario se envía con archivo adjunto
  @IsDateString({}, { message: 'La fecha de nacimiento no es válida' })
  fechaNacimiento: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  descripcion?: string;
}
