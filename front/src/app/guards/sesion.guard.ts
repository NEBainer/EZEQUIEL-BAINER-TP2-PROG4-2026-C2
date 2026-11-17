import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

// Pantallas con sesión. Es comodidad: la seguridad real es el 401 del back.
export const sesionGuard: CanActivateFn = (_ruta, estado) => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (!auth.obtenerToken()) {
    return router.createUrlTree(['/auth/login']);
  }
  // Hay token pero el back todavía no lo confirmó en esta visita: primero pasa por "cargando"
  if (!auth.sesionValidada()) {
    return router.createUrlTree(['/cargando'], { queryParams: { volver: estado.url } });
  }
  return true;
};
