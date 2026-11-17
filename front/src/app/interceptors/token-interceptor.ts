import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Auth } from '../services/auth';

// Agrega el token a cada petición a nuestro back y reacciona si el back responde 401
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);

  // El token nunca se le manda a otro servidor
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  // Sin sesión no hay nada para agregar. Las peticiones no se pueden modificar: se crea una copia.
  const token = auth.obtenerToken();
  const peticion = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(peticion).pipe(
    tap({
      error: (error: HttpErrorResponse) => {
        // En el login, un 401 significa "datos incorrectos", no "sesión vencida": lo resuelve esa pantalla
        const esLogin = req.url.endsWith('/auth/login');
        if (error.status === 401 && !esLogin) {
          auth.cerrarSesion();
          auth.avisoSesion.set('Tu sesión venció. Iniciá sesión de nuevo.');
          router.navigate(['/auth/login']);
        }
      },
    }),
  );
};
