import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Auth } from '../services/auth';

// Agrega el token a cada petición a nuestro back, para que ningún servicio tenga que acordarse
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Auth).obtenerToken();

  // Sin sesión no hay nada para agregar, y el token nunca se le manda a otro servidor
  if (!token || !req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  // Las peticiones no se pueden modificar: se crea una copia con el header agregado
  const reqConToken = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });
  return next(reqConToken);
};
