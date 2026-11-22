import { Component, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { contrasenasCoinciden } from '../../validadores/contrasenas-coinciden';
import { imagenValida } from '../../validadores/imagen-valida';
import { Chispas } from '../../directivas/chispas';
import { AutoCrecer } from '../../directivas/auto-crecer';

// Formulario con los datos de un usuario nuevo. Lo usan el registro y el alta del panel de administración (D-14).
// Solo valida y arma los datos: a dónde se mandan lo decide la pantalla que lo usa (por eso emite un output).
@Component({
  imports: [AutoCrecer, Chispas, ReactiveFormsModule],
  selector: 'app-formulario-usuario',
  styleUrl: './formulario-usuario.css',
  templateUrl: './formulario-usuario.html',
})
export class FormularioUsuario {
  // true en el panel de administración: muestra los radio buttons usuario/administrador
  conPerfil = input(false);
  textoBoton = input('Crear cuenta');
  textoCargando = input('Creando cuenta…');
  // Los maneja la pantalla, que es la que hace la petición
  cargando = input(false);
  errorServidor = input('');

  // Avisa que los datos son válidos y entrega el FormData listo para mandar al back
  enviar = output<FormData>();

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
      imagenPerfil: new FormControl<File | null>(null, { validators: [imagenValida] }),
      // Solo se manda si conPerfil es true. Arranca en "usuario" para que siempre haya uno elegido.
      perfil: new FormControl<'usuario' | 'administrador'>('usuario', { nonNullable: true }),
    },
    // Validador de grupo: necesita ver los dos campos de contraseña a la vez
    { validators: contrasenasCoinciden },
  );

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
  }

  alEnviar() {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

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
    // En el registro no se manda: igual, si alguien lo agregara, el back lo descarta (whitelist)
    if (this.conPerfil()) {
      datos.append('perfil', valores.perfil);
    }

    this.enviar.emit(datos);
  }
}
