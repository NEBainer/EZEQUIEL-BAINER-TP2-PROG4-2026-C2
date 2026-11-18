import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Comentario, RespuestaComentarios } from '../interfaces/comentario';

// Comunicación con las rutas /comentarios del back. El token lo agrega el interceptor.
@Service()
export class Comentarios {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/comentarios`;

  // Los más recientes primero; offset = cuántos ya se mostraron
  listar(publicacion: string, offset: number, limit: number) {
    const params = new HttpParams()
      .set('publicacion', publicacion)
      .set('offset', offset)
      .set('limit', limit);
    return this.http.get<RespuestaComentarios>(this.apiUrl, { params });
  }

  crear(publicacion: string, mensaje: string) {
    return this.http.post<Comentario>(this.apiUrl, { publicacion, mensaje });
  }

  // Solo el autor puede editar; el back marca "modificado"
  editar(id: string, mensaje: string) {
    return this.http.put<Comentario>(`${this.apiUrl}/${id}`, { mensaje });
  }
}
