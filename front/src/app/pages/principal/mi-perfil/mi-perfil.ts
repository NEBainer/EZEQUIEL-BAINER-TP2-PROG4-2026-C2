import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Comentarios } from '../../../components/comentarios/comentarios';
import { Publicacion } from '../../../components/publicacion/publicacion';
import { Publicacion as DatosPublicacion } from '../../../interfaces/publicacion';
import { Auth } from '../../../services/auth';
import { Publicaciones as PublicacionesService } from '../../../services/publicaciones';
import { Usuarios } from '../../../services/usuarios';
import { InicialPipe } from '../../../pipes/inicial-pipe';
import { AutoCrecer } from '../../../directivas/auto-crecer';
import { Enfocar } from '../../../directivas/enfocar';

const CANTIDAD_ULTIMAS = 3;

@Component({
  imports: [AutoCrecer, Comentarios, DatePipe, Enfocar, InicialPipe, Publicacion, ReactiveFormsModule, RouterLink],
  selector: 'app-mi-perfil',
  styleUrl: './mi-perfil.css',
  templateUrl: './mi-perfil.html',
})
export class MiPerfil implements OnInit, OnDestroy {
  private auth = inject(Auth);
  private servicio = inject(PublicacionesService);
  private usuarios = inject(Usuarios);
  private suscripcion?: Subscription;
  private suscripcionEdicion?: Subscription;

  // Los datos del usuario ya llegaron con el login: no hace falta volver a pedirlos
  usuario = this.auth.usuarioActual;

  publicaciones = signal<DatosPublicacion[]>([]);
  cargando = signal(true);
  error = signal('');

  // Edición del perfil: solo los campos sencillos (mismas reglas que el EditarPerfilDto del back)
  editando = signal(false);
  guardando = signal(false);
  errorEdicion = signal('');
  exito = signal('');
  formulario = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(50)] }),
    apellido: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(50)] }),
    descripcion: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(200)] }),
  });

  ngOnInit() {
    this.cargar();
  }

  ngOnDestroy() {
    this.suscripcion?.unsubscribe();
    this.suscripcionEdicion?.unsubscribe();
  }

  // Abre el formulario con los datos actuales ya cargados
  empezarEdicion() {
    const usuario = this.usuario();
    if (!usuario) {
      return;
    }
    this.formulario.reset({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      descripcion: usuario.descripcion ?? '',
    });
    this.errorEdicion.set('');
    this.exito.set('');
    this.editando.set(true);
  }

  cancelarEdicion() {
    this.editando.set(false);
  }

  guardar() {
    // Si algo no cumple las reglas, se muestran los errores en vez de enviar
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.errorEdicion.set('');
    this.suscripcionEdicion = this.usuarios.editarPerfil(this.formulario.getRawValue()).subscribe({
      next: (usuarioActualizado) => {
        // Con esto la tarjeta (y cualquier pantalla que use el usuario) muestra los datos nuevos
        this.auth.actualizarUsuarioActual(usuarioActualizado);
        this.guardando.set(false);
        this.editando.set(false);
        this.exito.set('Perfil actualizado.');
      },
      error: () => {
        // Con 401 el interceptor ya llevó al login; si fue otro error, se puede reintentar
        this.guardando.set(false);
        this.errorEdicion.set('No se pudieron guardar los cambios. Probá de nuevo.');
      },
    });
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
