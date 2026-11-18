import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Comentarios } from '../../../components/comentarios/comentarios';
import { Publicacion } from '../../../components/publicacion/publicacion';
import { Publicacion as DatosPublicacion } from '../../../interfaces/publicacion';
import { Auth } from '../../../services/auth';
import { Publicaciones as PublicacionesService } from '../../../services/publicaciones';

const CANTIDAD_ULTIMAS = 3;

@Component({
  imports: [Comentarios, DatePipe, Publicacion, RouterLink],
  selector: 'app-mi-perfil',
  styleUrl: './mi-perfil.css',
  templateUrl: './mi-perfil.html',
})
export class MiPerfil implements OnInit, OnDestroy {
  private auth = inject(Auth);
  private servicio = inject(PublicacionesService);
  private suscripcion?: Subscription;

  // Los datos del usuario ya llegaron con el login: no hace falta volver a pedirlos
  usuario = this.auth.usuarioActual;
  inicial = computed(() => this.usuario()?.nombreUsuario.charAt(0).toUpperCase() ?? '');

  publicaciones = signal<DatosPublicacion[]>([]);
  cargando = signal(true);
  error = signal('');

  ngOnInit() {
    this.cargar();
  }

  ngOnDestroy() {
    this.suscripcion?.unsubscribe();
  }

  cargar() {
    const usuario = this.usuario();
    if (!usuario) {
      this.cargando.set(false);
      return;
    }

    this.suscripcion?.unsubscribe();
    this.cargando.set(true);
    this.error.set('');

    // Reutiliza el listado general, filtrado por autor y con solo las últimas
    this.suscripcion = this.servicio
      .listar({ orden: 'fecha', offset: 0, limit: CANTIDAD_ULTIMAS, autor: usuario._id })
      .subscribe({
        next: (respuesta) => {
          this.publicaciones.set(respuesta.publicaciones);
          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudieron cargar tus publicaciones.');
          this.cargando.set(false);
        },
      });
  }
}
