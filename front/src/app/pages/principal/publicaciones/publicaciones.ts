import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Chispas } from '../../../directivas/chispas';
import { Modal } from '../../../components/modal/modal';
import { NuevaPublicacion } from '../../../components/nueva-publicacion/nueva-publicacion';
import { Publicacion } from '../../../components/publicacion/publicacion';
import { Publicacion as DatosPublicacion } from '../../../interfaces/publicacion';
import { Auth } from '../../../services/auth';
import { Publicaciones as PublicacionesService } from '../../../services/publicaciones';

const POR_PAGINA = 10;

@Component({
  imports: [Chispas, Modal, NuevaPublicacion, Publicacion, RouterLink],
  selector: 'app-publicaciones',
  styleUrl: './publicaciones.css',
  templateUrl: './publicaciones.html',
})
export class Publicaciones implements OnInit, OnDestroy {
  private servicio = inject(PublicacionesService);
  private auth = inject(Auth);
  private suscripcion?: Subscription;

  publicaciones = signal<DatosPublicacion[]>([]);
  total = signal(0);
  orden = signal<'fecha' | 'likes'>('fecha');
  pagina = signal(1);

  // Estados de la pantalla
  cargando = signal(true);
  error = signal('');
  sesionVencida = signal(false);
  errorAccion = signal('');
  likesEnCurso = signal<string[]>([]);
  publicando = signal(false); // true = formulario de nueva publicación abierto

  // La publicación que espera confirmación para eliminarse (null = modal cerrado)
  aEliminar = signal<DatosPublicacion | null>(null);

  totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / POR_PAGINA)));
  private usuarioId = computed(() => this.auth.usuarioActual()?._id);
  // Solo decide si se MUESTRA el botón: quien realmente controla el permiso es el back (403)
  private esAdministrador = computed(() => this.auth.usuarioActual()?.perfil === 'administrador');

  ngOnInit() {
    this.cargar();
  }

  ngOnDestroy() {
    this.suscripcion?.unsubscribe();
  }

  cargar() {
    // Si había una carga en curso se cancela, para que una respuesta vieja no pise a la nueva
    this.suscripcion?.unsubscribe();
    this.cargando.set(true);
    this.error.set('');
    this.sesionVencida.set(false);

    this.suscripcion = this.servicio
      .listar({
        orden: this.orden(),
        offset: (this.pagina() - 1) * POR_PAGINA,
        limit: POR_PAGINA,
      })
      .subscribe({
        next: (respuesta) => {
          // Si se eliminó la última de la página, vuelve a la anterior
          if (respuesta.publicaciones.length === 0 && this.pagina() > 1) {
            this.pagina.update((pagina) => pagina - 1);
            this.cargar();
            return;
          }
          this.publicaciones.set(respuesta.publicaciones);
          this.total.set(respuesta.total);
          this.cargando.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.cargando.set(false);
          this.sesionVencida.set(error.status === 401);
          this.error.set(this.mensajeDeError(error, 'No se pudieron cargar las publicaciones.'));
        },
      });
  }

  // Vuelve a la primera página por fecha, para que se vea lo que se acaba de publicar
  alPublicar() {
    this.publicando.set(false);
    this.orden.set('fecha');
    this.pagina.set(1);
    this.cargar();
  }

  cambiarOrden(evento: Event) {
    this.orden.set((evento.target as HTMLSelectElement).value as 'fecha' | 'likes');
    this.pagina.set(1);
    this.cargar();
  }

  irAPagina(pagina: number) {
    this.pagina.set(pagina);
    this.cargar();
    window.scrollTo({ top: 0 });
  }

  dioLike(publicacion: DatosPublicacion) {
    const id = this.usuarioId();
    return id !== undefined && publicacion.likes.includes(id);
  }

  esMia(publicacion: DatosPublicacion) {
    return publicacion.autor._id === this.usuarioId();
  }

  // El autor puede eliminar la suya; un administrador puede dar de baja cualquiera
  puedeEliminar(publicacion: DatosPublicacion) {
    return this.esMia(publicacion) || this.esAdministrador();
  }

  likeEnCurso(publicacion: DatosPublicacion) {
    return this.likesEnCurso().includes(publicacion._id);
  }

  // La publicación avisa que tocaron "Me gusta"; acá se decide qué hacer
  alternarLike(publicacion: DatosPublicacion) {
    const id = this.usuarioId();
    if (!id || this.likeEnCurso(publicacion)) {
      return;
    }

    this.errorAccion.set('');
    this.likesEnCurso.update((ids) => [...ids, publicacion._id]);

    // El servicio decide si da o quita el me gusta y devuelve la publicación actualizada
    this.servicio.alternarLike(publicacion, id).subscribe({
      next: (actualizada) => {
        // Nueva referencia del array, para que Angular detecte el cambio
        this.publicaciones.update((lista) =>
          lista.map((p) => (p._id === actualizada._id ? actualizada : p)),
        );
        this.terminarLike(publicacion._id);
      },
      error: (error: HttpErrorResponse) => {
        this.errorAccion.set(this.mensajeDeError(error, 'No se pudo actualizar el me gusta.'));
        this.terminarLike(publicacion._id);
      },
    });
  }

  confirmarEliminar() {
    const publicacion = this.aEliminar();
    if (!publicacion) {
      return;
    }

    this.errorAccion.set('');
    this.aEliminar.set(null);
    this.servicio.eliminar(publicacion._id).subscribe({
      next: () => this.cargar(),
      error: (error: HttpErrorResponse) => {
        this.errorAccion.set(this.mensajeDeError(error, 'No se pudo eliminar la publicación.'));
      },
    });
  }

  private terminarLike(idPublicacion: string) {
    this.likesEnCurso.update((ids) => ids.filter((id) => id !== idPublicacion));
  }

  private mensajeDeError(error: HttpErrorResponse, mensajeGeneral: string) {
    if (error.status === 0) {
      return 'No se pudo conectar con el servidor. Probá de nuevo en unos minutos.';
    }
    if (error.status === 401) {
      return 'Tu sesión venció. Iniciá sesión de nuevo.';
    }
    return mensajeGeneral;
  }
}
