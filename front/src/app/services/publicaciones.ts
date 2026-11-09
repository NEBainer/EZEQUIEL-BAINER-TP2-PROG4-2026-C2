import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {
  FiltrosPublicaciones,
  Publicacion,
  RespuestaPublicaciones,
} from '../interfaces/publicacion';

// Comunicación con las rutas /publicaciones del back. El token lo agrega el interceptor.
@Service()
export class Publicaciones {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/publicaciones`;

  listar(filtros: FiltrosPublicaciones) {
    let params = new HttpParams()
      .set('orden', filtros.orden)
      .set('offset', filtros.offset)
      .set('limit', filtros.limit);
    if (filtros.autor) {
      params = params.set('autor', filtros.autor);
    }
    return this.http.get<RespuestaPublicaciones>(this.apiUrl, { params });
  }

  // FormData porque puede llevar una imagen (D-08)
  crear(datos: FormData) {
    return this.http.post<Publicacion>(this.apiUrl, datos);
  }

  eliminar(id: string) {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/${id}`);
  }

  darLike(id: string) {
    return this.http.post<{ cantidadLikes: number }>(`${this.apiUrl}/${id}/likes`, {});
  }

  quitarLike(id: string) {
    return this.http.delete<{ cantidadLikes: number }>(`${this.apiUrl}/${id}/likes`);
  }
}
