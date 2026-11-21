import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../../services/auth';
import { Logo } from '../../components/logo/logo';
import { Modal } from '../../components/modal/modal';

const AVISO_ANTES_DE_VENCER = 5 * 60 * 1000; // 5 minutos, en milisegundos

// Contenedor de las pantallas con sesión: barra de navegación + la pantalla actual en su router-outlet.
// Como está presente en todas esas pantallas, acá vive el único timer de la sesión.
@Component({
  imports: [DatePipe, Logo, Modal, RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-principal',
  styleUrl: './principal.css',
  templateUrl: './principal.html',
})
export class Principal implements OnInit, OnDestroy {
  private auth = inject(Auth);
  private router = inject(Router);

  private timerAviso?: ReturnType<typeof setTimeout>;
  private timerVencimiento?: ReturnType<typeof setTimeout>;

  mostrarAviso = signal(false);
  extendiendo = signal(false);
  errorExtender = signal('');
  venceA = signal<number | null>(null);

  // Muestra el enlace al panel de administración. Es solo UX: el back responde 403 a quien no es administrador.
  esAdministrador = computed(() => this.auth.usuarioActual()?.perfil === 'administrador');

  ngOnInit() {
    this.programarTimers();
  }

  // Al salir de las pantallas con sesión, los timers se cancelan
  ngOnDestroy() {
    this.cancelarTimers();
  }

  // Se calcula desde el vencimiento del token (no desde que se abrió la página): así un F5 no lo reinicia
  private programarTimers() {
    this.cancelarTimers();
    const vence = this.auth.vencimientoToken();
    if (!vence) {
      return;
    }
    this.venceA.set(vence);

    const faltaParaAviso = vence - AVISO_ANTES_DE_VENCER - Date.now();
    // Si ya quedan menos de 5 minutos (por ejemplo, tras un F5), el aviso aparece enseguida
    this.timerAviso = setTimeout(() => this.mostrarAviso.set(true), Math.max(faltaParaAviso, 0));
    // Si no se extiende, al vencer se cierra la sesión
    this.timerVencimiento = setTimeout(() => this.sesionVencida(), Math.max(vence - Date.now(), 0));
  }

  private cancelarTimers() {
    clearTimeout(this.timerAviso);
    clearTimeout(this.timerVencimiento);
  }

  extenderSesion() {
    this.extendiendo.set(true);
    this.errorExtender.set('');
    this.auth.refrescar().subscribe({
      next: () => {
        this.extendiendo.set(false);
        this.mostrarAviso.set(false);
        // Token nuevo, vencimiento nuevo: se vuelve a calcular todo
        this.programarTimers();
      },
      error: () => {
        // Con 401 el interceptor ya llevó al login; si fue otro error, se puede reintentar
        this.extendiendo.set(false);
        this.errorExtender.set('No se pudo extender la sesión. Probá de nuevo.');
      },
    });
  }

  private sesionVencida() {
    this.mostrarAviso.set(false);
    this.auth.cerrarSesion();
    this.auth.avisoSesion.set('Tu sesión venció. Iniciá sesión de nuevo.');
    this.router.navigate(['/auth/login']);
  }

  cerrarSesion() {
    this.auth.cerrarSesion();
    this.router.navigate(['/auth/login']);
  }
}
