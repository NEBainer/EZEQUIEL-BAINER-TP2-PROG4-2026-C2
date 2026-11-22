import { Component, computed, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Comentario as DatosComentario } from '../../interfaces/comentario';
import { Auth } from '../../services/auth';
import { Comentarios as ComentariosService } from '../../services/comentarios';
import { Comentario } from '../comentario/comentario';
import { AutoCrecer } from '../../directivas/auto-crecer';

// Sección de comentarios de una publicación: escribir, listar de a pocos y "cargar más"
@Component({
  imports: [AutoCrecer, Comentario, ReactiveFormsModule],
  selector: 'app-comentarios',
  styleUrl: './comentarios.css',
  templateUrl: './comentarios.html',
})
export class Comentarios implements OnInit, OnDestroy {
  private servicio = inject(ComentariosService);
  private auth = inject(Auth);
  private suscripcion?: Subscription;

  publicacionId = input.required<string>();
  porPagina = input(5);
  conFormulario = input(true); // false = solo lectura (ej.: Mi Perfil)

  comentarios = signal<DatosComentario[]>([]);
  total = signal(0);
  cargando = signal(true);
  cargandoMas = signal(false);
  error = signal('');
  enviando = signal(false);
  errorEnvio = signal('');

  // Queda el botón "Cargar más" mientras falten comentarios por traer
  hayMas = computed(() => this.comentarios().length < this.total());
  private usuarioId = computed(() => this.auth.usuarioActual()?._id);

  // Con [formGroup], Angular maneja el envío del form (sin él, el navegador recarga la página)
  formulario = new FormGroup({
    mensaje: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(500)],
    }),
  });
  nuevo = this.formulario.controls.mensaje;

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
    this.suscripcion = this.servicio.listar(this.publicacionId(), 0, this.porPagina()).subscribe({
      next: (respuesta) => {
        this.comentarios.set(respuesta.comentarios);
        this.total.set(respuesta.total);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        if (error.status !== 401) {
          this.error.set('No se pudieron cargar los comentarios.');
        }
      },
    });
  }

  // offset = cuántos ya se muestran: los siguientes se SUMAN abajo, sin borrar los anteriores
  cargarMas() {
    this.cargandoMas.set(true);
    this.servicio.listar(this.publicacionId(), this.comentarios().length, this.porPagina()).subscribe({
      next: (respuesta) => {
        this.comentarios.update((lista) => [...lista, ...respuesta.comentarios]);
        this.total.set(respuesta.total);
        this.cargandoMas.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar más comentarios.');
        this.cargandoMas.set(false);
      },
    });
  }

  comentar() {
    if (this.nuevo.invalid) {
      this.nuevo.markAsTouched();
      return;
    }

    this.enviando.set(true);
    this.errorEnvio.set('');
    this.servicio.crear(this.publicacionId(), this.nuevo.value).subscribe({
      next: (creado) => {
        // Es el más nuevo: va primero
        this.comentarios.update((lista) => [creado, ...lista]);
        this.total.update((total) => total + 1);
        this.formulario.reset();
        this.enviando.set(false);
      },
      error: () => {
        this.errorEnvio.set('No se pudo publicar el comentario. Probá de nuevo.');
        this.enviando.set(false);
      },
    });
  }

  esMio(comentario: DatosComentario) {
    return comentario.autor._id === this.usuarioId();
  }

  reemplazar(actualizado: DatosComentario) {
    this.comentarios.update((lista) => lista.map((c) => (c._id === actualizado._id ? actualizado : c)));
  }
}
