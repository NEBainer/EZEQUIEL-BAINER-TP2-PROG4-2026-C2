// Usuario tal como lo devuelve el back (nunca incluye la contraseña)
export interface Usuario {
  _id: string;
  nombre: string;
  apellido: string;
  correo: string;
  nombreUsuario: string;
  fechaNacimiento: string;
  descripcion?: string;
  imagenPerfil?: string;
  perfil: 'usuario' | 'administrador';
  activo: boolean;
}

// Datos que se pueden cambiar del propio perfil (mismos nombres que EditarPerfilDto del back)
export interface DatosEditarPerfil {
  nombre: string;
  apellido: string;
  descripcion: string;
}

// Datos que se mandan para iniciar sesión (mismos nombres que IniciarSesionDto del back)
export interface DatosLogin {
  correoOUsuario: string;
  contrasena: string;
}

// Lo que responde el back al iniciar sesión o registrarse
export interface RespuestaAuth {
  usuario: Usuario;
  token: string;
}
