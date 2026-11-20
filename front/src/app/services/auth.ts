import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { DatosLogin, RespuestaAuth, Usuario } from '../interfaces/usuario';

const CLAVE_TOKEN = 'token';
const CLAVE_USUARIO = 'usuario';

// Comunicación con las rutas /auth del back y datos de la sesión actual.
// Los componentes nunca llaman al back directamente.
@Service()
export class Auth {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/auth`;

  // Quién inició sesión. Arranca con lo guardado para no perder la sesión al recargar la página.
  usuarioActual = signal<Usuario | null>(this.leerUsuarioGuardado());

  // true cuando el back ya confirmó el token en esta visita (login, registro o autorizar).
  // Así se valida una sola vez al abrir la app y no en cada cambio de pantalla.
  sesionValidada = signal(false);

  // Mensaje que el interceptor le deja al login cuando la sesión venció (vacío = no hay aviso)
  avisoSesion = signal('');

  // Responde 200 con el usuario y su token, o 401 si los datos no coinciden
  login(datos: DatosLogin) {
    return this.http
      .post<RespuestaAuth>(`${this.apiUrl}/login`, datos)
      .pipe(tap((respuesta) => this.guardarSesion(respuesta)));
  }

  // Se manda como FormData (multipart/form-data) porque puede llevar la foto de perfil (D-08).
  // Responde 201 con el usuario y su token, o 400 (datos inválidos, correo o usuario repetido)
  registro(datos: FormData) {
    return this.http
      .post<RespuestaAuth>(`${this.apiUrl}/registro`, datos)
      .pipe(tap((respuesta) => this.guardarSesion(respuesta)));
  }

  // Pregunta al back si el token guardado sigue valiendo. 200 con los datos actuales o 401.
  autorizar() {
    return this.http.post<Usuario>(`${this.apiUrl}/autorizar`, {}).pipe(
      tap((usuario) => {
        localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
        this.usuarioActual.set(usuario);
        this.sesionValidada.set(true);
      }),
    );
  }

  // Extender la sesión: con el token vigente, el back entrega uno nuevo con otros 15 minutos
  refrescar() {
    return this.http
      .post<{ token: string }>(`${this.apiUrl}/refrescar`, {})
      .pipe(tap(({ token }) => localStorage.setItem(CLAVE_TOKEN, token)));
  }

  // Cuándo vence el token guardado, en milisegundos (o null si no hay token).
  // Solo LEE el contenido para saber la hora; verificar si es válido es trabajo del back.
  vencimientoToken(): number | null {
    const token = this.obtenerToken();
    if (!token) {
      return null;
    }
    try {
      // El token es "encabezado.contenido.firma"; el contenido está en Base64URL
      const contenido = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const { exp } = JSON.parse(atob(contenido));
      return exp * 1000; // JWT usa segundos; JavaScript, milisegundos
    } catch {
      return null;
    }
  }

  // Cuando cambian los datos del usuario (por ejemplo, al editar el perfil): se guardan para que
  // sobrevivan a un F5 y se avisa al signal, así toda pantalla que lo use se actualiza sola
  actualizarUsuarioActual(usuario: Usuario) {
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    this.usuarioActual.set(usuario);
  }

  cerrarSesion() {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
    this.usuarioActual.set(null);
    this.sesionValidada.set(false);
  }

  // El token lo lee el interceptor para mandarlo en cada petición
  obtenerToken() {
    return localStorage.getItem(CLAVE_TOKEN);
  }

  private guardarSesion(respuesta: RespuestaAuth) {
    localStorage.setItem(CLAVE_TOKEN, respuesta.token);
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(respuesta.usuario));
    this.usuarioActual.set(respuesta.usuario);
    this.sesionValidada.set(true);
  }

  private leerUsuarioGuardado(): Usuario | null {
    const guardado = localStorage.getItem(CLAVE_USUARIO);
    return guardado ? JSON.parse(guardado) : null;
  }
}
