import { ApplicationConfig, provideBrowserGlobalErrorListeners, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { tokenInterceptor } from './interceptors/token-interceptor';
import { provideServiceWorker } from '@angular/service-worker';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Habilita HttpClient; el interceptor corre en cada petición que sale
    provideHttpClient(withInterceptors([tokenInterceptor])),
    // PWA: registra el service worker, que guarda los archivos de la app (ngsw-config.json).
    // Solo en el build de producción: en ng serve no funciona (isDevMode da true).
    // Se registra cuando la app termina de arrancar (o a los 30 s), para no frenar la primera carga.
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
