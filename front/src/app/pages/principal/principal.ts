import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../../services/auth';
import { Logo } from '../../components/logo/logo';

// Contenedor de las pantallas con sesión: barra de navegación + la pantalla actual en su router-outlet
@Component({
  imports: [Logo, RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-principal',
  styleUrl: './principal.css',
  templateUrl: './principal.html',
})
export class Principal {
  private auth = inject(Auth);
  private router = inject(Router);

  cerrarSesion() {
    this.auth.cerrarSesion();
    this.router.navigate(['/auth/login']);
  }
}
