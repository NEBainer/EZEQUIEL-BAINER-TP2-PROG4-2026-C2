import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { DatosLogin, Usuario } from '../interfaces/usuario';

// Comunicación con las rutas /auth del back. Los componentes nunca llaman al back directamente.
@Service()
export class Auth {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/auth`;

  // Devuelve el usuario sin la contraseña (200) o un error 401 si los datos no coinciden
  login(datos: DatosLogin) {
    return this.http.post<Usuario>(`${this.apiUrl}/login`, datos);
  }
}
