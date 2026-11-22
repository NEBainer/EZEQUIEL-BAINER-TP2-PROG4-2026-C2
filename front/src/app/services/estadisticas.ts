import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Dato } from '../interfaces/estadistica';

// Comunicación con las rutas /estadisticas del back (solo administradores: si no, responde 403).
// Las fechas van en formato AAAA-MM-DD, el mismo que da un <input type="date">.
@Service()
export class Estadisticas {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/estadisticas`;

  // Cantidad de publicaciones de cada usuario en el lapso (gráfico de barras)
  publicacionesPorUsuario(desde: string, hasta: string) {
    return this.pedir('publicaciones-por-usuario', desde, hasta);
  }

  // Cantidad de comentarios de cada día del lapso, incluidos los días en 0 (gráfico de línea)
  comentariosPorDia(desde: string, hasta: string) {
    return this.pedir('comentarios', desde, hasta);
  }

  // Las 5 publicaciones con más comentarios en el lapso (gráfico de torta)
  comentariosPorPublicacion(desde: string, hasta: string) {
    return this.pedir('comentarios-por-publicacion', desde, hasta);
  }

  // Las tres rutas reciben lo mismo y devuelven lo mismo: solo cambia el final de la URL
  private pedir(ruta: string, desde: string, hasta: string) {
    const params = new HttpParams().set('desde', desde).set('hasta', hasta);
    return this.http.get<Dato[]>(`${this.apiUrl}/${ruta}`, { params });
  }
}
