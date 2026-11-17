import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Logo } from '../../components/logo/logo';
import { Auth } from '../../services/auth';

// Primera pantalla de la app: valida el token guardado contra el back antes de entrar
@Component({
  imports: [Logo],
  selector: 'app-cargando',
  styleUrl: './cargando.css',
  templateUrl: './cargando.html',
})
export class Cargando implements OnInit, OnDestroy {
  private auth = inject(Auth);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);
  private suscripcion?: Subscription;

  error = signal('');

  // Los 8 cuadraditos del spinner
  cuadros = [0, 1, 2, 3, 4, 5, 6, 7];

  ngOnInit() {
    this.validar();
  }

  ngOnDestroy() {
    this.suscripcion?.unsubscribe();
  }

  validar() {
    // Sin token no hay nada que validar
    if (!this.auth.obtenerToken()) {
      this.router.navigate(['/auth/login'], { replaceUrl: true });
      return;
    }

    this.error.set('');
    this.suscripcion?.unsubscribe();
    this.suscripcion = this.auth.autorizar().subscribe({
      // replaceUrl: "cargando" no queda en el historial, así "Atrás" no vuelve a esta pantalla
      next: () => this.router.navigateByUrl(this.destino(), { replaceUrl: true }),
      error: (error: HttpErrorResponse) => {
        // Con 401 el interceptor ya cerró la sesión y llevó al login
        if (error.status !== 401) {
          this.error.set('No se pudo conectar con el servidor. Probá de nuevo en unos minutos.');
        }
      },
    });
  }

  // Vuelve a la pantalla que se quería abrir (ej.: F5 en Mi perfil); si no, a Publicaciones
  private destino() {
    const volver = this.ruta.snapshot.queryParamMap.get('volver');
    // Solo direcciones internas de la app
    return volver?.startsWith('/') && !volver.startsWith('//') ? volver : '/publicaciones';
  }
}
