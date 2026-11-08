import { IsNotEmpty, IsString } from 'class-validator';

// Datos del login. Un solo campo acepta correo o nombre de usuario (los dos son únicos en la base).
export class IniciarSesionDto {
  @IsString()
  @IsNotEmpty({ message: 'Ingresá tu correo o nombre de usuario' })
  correoOUsuario: string;

  @IsString()
  @IsNotEmpty({ message: 'Ingresá tu contraseña' })
  contrasena: string;
}
