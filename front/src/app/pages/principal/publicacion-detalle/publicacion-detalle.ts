import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Comentarios } from '../../../components/comentarios/comentarios';
import { Modal } from '../../../components/modal/modal';
import { Publicacion } from '../../../components/publicacion/publicacion';
import { Publicacion as DatosPublicacion } from '../../../interfaces/publicacion';
import { Auth } from '../../../services/auth';
import { Publicaciones as PublicacionesService } from '../../../services/publicaciones';

// Una publicación sola, con sus comentarios
@Component({
  imports: [Comentarios, Modal, Publicacion, RouterLink],
  selector: 'app-publicacion-detalle',
  styleUrl: './publicacion-detalle.css',
  templateUrl: './publicacion-detalle.html',
})
export class PublicacionDetalle implements OnInit, OnDestroy {
  private servicio = inject(PublicacionesService);
  private auth = inject(Auth);
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);
  private suscripcion?: Subscription;

  // El :id de la dirección /publicaciones/:id
  private id = this.ruta.snapshot.paramMap.get('id') ?? '';
  private usuarioId = computed(() => this.auth.usuarioActual()?._id);

  publicacion = signal<DatosPublicacion | null>(null);
  cargando = signal(true);
  noExiste = signal(false);
  error = signal('');
  errorAccion = signal('');
  likeEnCurso = signal(false);
  confirmandoEliminar = signal(false);

  dioLike = computed(() => {
    const id = this.usuarioId();
    return id !== undefined && (this.publicacion()?.likes.includes(id) ?? false);
  });
  esMia = computed(() => this.publicacion()?.autor._id === this.usuarioId());
  // El autor puede eliminar la suya; un administrador puede dar de baja cualquiera (el permiso real lo controla el back)
  puedeEliminar = computed(() => this.esMia() || this.auth.usuarioActual()?.perfil === 'administrador');

  ngOnInit() {
    this.cargar();
  }

  ngOnDestroy() {
    this.suscripcion?.unsubscribe();
  }

  cargar() {
    this.suscripcion?.unsubscribe();
    this.cargando.set(true);
    this.error.set('');
    this.noExiste.set(false);

    this.suscripcion = this.servicio.obtener(this.id).subscribe({
      next: (publicacion) => {
        this.publicacion.set(publicacion);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        // 404: no existe o fue dada de baja. 400: el id de la dirección está mal escrito.
        if (error.status === 404 || error.status === 400) {
          this.noExiste.set(true);
        } else if (error.status !== 401) {
          this.error.set('No se pudo cargar la publicación. Probá de nuevo en unos minutos.');
        }
      },
    });
  }

  alternarLike() {
    const publicacion = this.publicacion();
    const id = this.usuarioId();
    if (!publicacion || !id || this.likeEnCurso()) {
      return;
    }

    this.errorAccion.set('');
    this.likeEnCurso.set(true);
    this.servicio.alternarLike(publicacion, id).subscribe({
      next: (actualizada) => {
        this.publicacion.set(actualizada);
        this.likeEnCurso.set(false);
      },
      error: () => {
        this.errorAccion.set('No se pudo actualizar el me gusta.');
        this.likeEnCurso.set(false);
      },
    });
  }

  confirmarEliminar() {
    this.confirmandoEliminar.set(false);
    this.servicio.eliminar(this.id).subscribe({
      // Ya no existe: se vuelve al listado
      next: () => this.router.navigate(['/publicaciones']),
      error: () => this.errorAccion.set('No se pudo eliminar la publicación.'),
    });
  }
}
