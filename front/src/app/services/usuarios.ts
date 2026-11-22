import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { DatosEditarPerfil, Usuario } from '../interfaces/usuario';

// Comunicación con las rutas /usuarios del back. El token lo agrega el interceptor.
@Service()
export class Usuarios {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/usuarios`;

  // No lleva id: el back sabe quién es por el token. Devuelve el usuario ya actualizado.
  editarPerfil(datos: DatosEditarPerfil) {
    return this.http.patch<Usuario>(`${this.apiUrl}/mi-perfil`, datos);
  }

  // Panel de administración (el back responde 403 si el token no es de un administrador)
  listar() {
    return this.http.get<Usuario[]>(this.apiUrl);
  }

  // Alta con perfil elegido. FormData porque puede llevar la foto (mismo formato que el registro, D-08).
  // Devuelve el usuario creado, sin token: el administrador sigue con su propia sesión.
  crear(datos: FormData) {
    return this.http.post<Usuario>(this.apiUrl, datos);
  }

  // Baja lógica: el back lo deja con activo: false y devuelve el usuario actualizado
  deshabilitar(id: string) {
    return this.http.delete<Usuario>(`${this.apiUrl}/${id}`);
  }

  rehabilitar(id: string) {
    return this.http.post<Usuario>(`${this.apiUrl}/${id}/rehabilitar`, {});
  }
}
