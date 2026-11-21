import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../services/auth';
import { Logo } from '../../../components/logo/logo';
import { Chispas } from '../../../directivas/chispas';
import { Spinner } from '../../../components/spinner/spinner';

@Component({
  imports: [Chispas, Logo, ReactiveFormsModule, RouterLink, Spinner],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(Auth);
  private router = inject(Router);

  // Mismas reglas que pide la consigna; el back igual vuelve a controlar
  formulario = new FormGroup({
    correoOUsuario: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    contrasena: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/(?=.*[A-Z])(?=.*\d)/),
      ],
    }),
  });

  // Estado de la pantalla: cambian de forma asincrónica (cuando responde el back)
  cargando = signal(false);
  errorServidor = signal('');

  // Aviso que deja el interceptor cuando la sesión venció
  aviso = this.auth.avisoSesion;

  enviar() {
    // Si falta algo, se muestran los errores de todos los campos en vez de enviar
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.errorServidor.set('');
    this.aviso.set('');

    // La petición termina sola al recibir la respuesta: no hace falta desuscribirse
    this.auth.login(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.router.navigate(['/publicaciones']);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        if (error.status === 0) {
          this.errorServidor.set('No se pudo conectar con el servidor. Probá de nuevo en unos minutos.');
        } else if (error.status === 401 || error.status === 403) {
          // 401: usuario o contraseña incorrectos. 403: usuario deshabilitado. El back manda el mensaje.
          this.errorServidor.set(error.error.message);
        } else {
          this.errorServidor.set('Algo salió mal. Probá de nuevo.');
        }
      },
    });
  }
}
