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
}
