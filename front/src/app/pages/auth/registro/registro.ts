import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../services/auth';
import { contrasenasCoinciden } from '../../../validadores/contrasenas-coinciden';
import { Modal } from '../../../components/modal/modal';

const TAMANO_MAXIMO_IMAGEN = 2 * 1024 * 1024; // 2 MB, el mismo límite que el back

@Component({
  imports: [ReactiveFormsModule, RouterLink, Modal],
  selector: 'app-registro',
  styleUrl: './registro.css',
  templateUrl: './registro.html',
})
export class Registro {
  private auth = inject(Auth);
  private router = inject(Router);

  // Mismas reglas que CrearUsuarioDto en el back
  formulario = new FormGroup(
    {
      nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(50)] }),
      apellido: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(50)] }),
      correo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
      nombreUsuario: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3), Validators.maxLength(20)],
      }),
      contrasena: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(8), Validators.pattern(/(?=.*[A-Z])(?=.*\d)/)],
      }),
      repetirContrasena: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      fechaNacimiento: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      descripcion: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(200)] }),
      imagenPerfil: new FormControl<File | null>(null),
    },
    // Validador de grupo: necesita ver los dos campos de contraseña a la vez
    { validators: contrasenasCoinciden },
  );

  cargando = signal(false);
  errorServidor = signal('');
  cuentaCreada = signal(false);

  // El error de un campo se muestra recién cuando el usuario pasó por él
  invalido(campo: keyof typeof this.formulario.controls) {
    const control = this.formulario.controls[campo];
    return control.touched && control.invalid;
  }

  // "Repetir contraseña" también es inválido cuando no coincide (ese error lo marca el validador del grupo)
  repeticionInvalida() {
    return (
      this.formulario.controls.repetirContrasena.touched &&
      (this.formulario.controls.repetirContrasena.invalid || this.formulario.hasError('contrasenasNoCoinciden'))
    );
  }

  // El input file no se conecta solo al formulario: se toma el archivo elegido y se guarda en el control
  cargarImagen(evento: Event) {
    const elemento = evento.target as HTMLInputElement;
    const archivo = elemento.files?.[0] ?? null;
    const control = this.formulario.controls.imagenPerfil;

    control.setValue(archivo);
    control.markAsTouched();
    if (archivo && !archivo.type.startsWith('image/')) {
      control.setErrors({ noEsImagen: true });
    } else if (archivo && archivo.size > TAMANO_MAXIMO_IMAGEN) {
      control.setErrors({ muyGrande: true });
    }
  }

  irAlLogin() {
    this.router.navigate(['/auth/login']);
  }

  // Si cierra el modal sin ir al login, el formulario queda limpio para no reenviar los mismos datos
  cerrarModal() {
    this.cuentaCreada.set(false);
    this.formulario.reset();
  }

  enviar() {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.errorServidor.set('');

    // FormData arma el multipart/form-data que espera el FileInterceptor del back (D-08).
    // repetirContrasena no viaja: solo sirve para controlar en el front.
    const valores = this.formulario.getRawValue();
    const datos = new FormData();
    datos.append('nombre', valores.nombre);
    datos.append('apellido', valores.apellido);
    datos.append('correo', valores.correo);
    datos.append('nombreUsuario', valores.nombreUsuario);
    datos.append('contrasena', valores.contrasena);
    datos.append('fechaNacimiento', valores.fechaNacimiento);
    if (valores.descripcion) {
      datos.append('descripcion', valores.descripcion);
    }
    if (valores.imagenPerfil) {
      datos.append('imagenPerfil', valores.imagenPerfil);
    }

    this.auth.registro(datos).subscribe({
      next: () => {
        this.cargando.set(false);
        this.cuentaCreada.set(true);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        if (error.status === 0) {
          this.errorServidor.set('No se pudo conectar con el servidor. Probá de nuevo en unos minutos.');
        } else if (error.status === 400) {
          // El back manda un texto (correo repetido) o una lista (validaciones del DTO)
          const mensaje = error.error.message;
          this.errorServidor.set(Array.isArray(mensaje) ? mensaje.join('. ') : mensaje);
        } else {
          this.errorServidor.set('Algo salió mal. Probá de nuevo.');
        }
      },
    });
  }
}
