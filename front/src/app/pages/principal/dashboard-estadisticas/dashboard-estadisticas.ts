import { Component, inject, OnDestroy, OnInit, signal, WritableSignal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, Subscription } from 'rxjs';
import { Grafico } from '../../../components/grafico/grafico';
import { PestanasOperador } from '../../../components/pestanas-operador/pestanas-operador';
import { Spinner } from '../../../components/spinner/spinner';
import { Dato, TipoGrafico } from '../../../interfaces/estadistica';
import { FechaCortaPipe } from '../../../pipes/fecha-corta-pipe';
import { Estadisticas } from '../../../services/estadisticas';
import { lapsoValido } from '../../../validadores/lapso-valido';

// Lo que necesita la pantalla de cada gráfico mientras se pide y cuando llega
interface EstadoGrafico {
  cargando: boolean;
  error: boolean;
  datos: Dato[];
}

// Un gráfico de la pantalla: qué muestra, cómo lo pide y en qué estado está
interface Seccion {
  titulo: string;
  tipo: TipoGrafico;
  columna: string;
  vacio: string;
  pedir: (desde: string, hasta: string) => Observable<Dato[]>;
  estado: WritableSignal<EstadoGrafico>;
}

// Panel de estadísticas (solo administradores: adminGuard en el front y AdminGuard en el back).
// El administrador elige un lapso y se piden los 3 gráficos; cada uno carga y falla por separado.
@Component({
  imports: [ReactiveFormsModule, Grafico, PestanasOperador, Spinner, FechaCortaPipe],
  selector: 'app-dashboard-estadisticas',
  styleUrl: './dashboard-estadisticas.css',
  templateUrl: './dashboard-estadisticas.html',
})
export class DashboardEstadisticas implements OnInit, OnDestroy {
  private servicio = inject(Estadisticas);
  private suscripciones: Subscription[] = [];

  // Hoy en hora local (AAAA-MM-DD): tope de los campos de fecha
  hoy = this.aTexto(new Date());

  // Arranca con los últimos 7 días (hoy incluido) para que la pantalla nunca empiece vacía
  formulario = new FormGroup(
    {
      desde: new FormControl(this.aTexto(this.haceDias(6)), { nonNullable: true, validators: [Validators.required] }),
      hasta: new FormControl(this.hoy, { nonNullable: true, validators: [Validators.required] }),
    },
    // Validador de grupo: necesita ver las dos fechas a la vez
    { validators: lapsoValido },
  );

  // El lapso de los gráficos que se están mostrando (no el que se está escribiendo en el formulario)
  lapso = signal({ desde: '', hasta: '' });

  secciones: Seccion[] = [
    {
      titulo: 'Publicaciones por usuario',
      tipo: 'bar',
      columna: 'Usuario',
      vacio: 'No hubo publicaciones en este lapso.',
      pedir: (desde, hasta) => this.servicio.publicacionesPorUsuario(desde, hasta),
      estado: signal({ cargando: true, error: false, datos: [] }),
    },
    {
      titulo: 'Comentarios por día',
      tipo: 'line',
      columna: 'Día',
      vacio: 'No hubo comentarios en este lapso.',
      pedir: (desde, hasta) => this.servicio.comentariosPorDia(desde, hasta),
      estado: signal({ cargando: true, error: false, datos: [] }),
    },
    {
      titulo: 'Publicaciones más comentadas',
      tipo: 'doughnut',
      columna: 'Publicación',
      vacio: 'Ninguna publicación recibió comentarios en este lapso.',
      pedir: (desde, hasta) => this.servicio.comentariosPorPublicacion(desde, hasta),
      estado: signal({ cargando: true, error: false, datos: [] }),
    },
  ];

  ngOnInit() {
    this.consultar();
  }

  ngOnDestroy() {
    this.cancelarPedidos();
  }

  // El error de una fecha se muestra recién cuando el usuario pasó por el campo
  invalido(campo: 'desde' | 'hasta') {
    const control = this.formulario.controls[campo];
    return control.touched && control.invalid;
  }

  // Vacío también cuando todo da 0: "comentarios por día" siempre trae un dato por día, aunque sea 0.
  // every() con una lista vacía da true, así que cubre los dos casos.
  sinDatos(seccion: Seccion) {
    return seccion.estado().datos.every((dato) => dato.cantidad === 0);
  }

  lapsoInvertido() {
    return this.formulario.hasError('lapsoInvertido');
  }

  consultar() {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const { desde, hasta } = this.formulario.getRawValue();
    this.lapso.set({ desde, hasta });

    // Si había pedidos de un lapso anterior todavía en camino, se cancelan: que no pisen a los nuevos
    this.cancelarPedidos();
    this.suscripciones = this.secciones.map((seccion) => this.cargar(seccion));
  }

  // Botón "Reintentar" de un gráfico que falló: vuelve a pedir solo ese, con el lapso que se muestra
  reintentar(seccion: Seccion) {
    this.suscripciones.push(this.cargar(seccion));
  }

  // Pide un gráfico y va actualizando su estado. Se reemplaza el objeto entero para que el signal avise
  private cargar(seccion: Seccion) {
    const { desde, hasta } = this.lapso();
    seccion.estado.set({ cargando: true, error: false, datos: [] });

    return seccion.pedir(desde, hasta).subscribe({
      next: (datos) => seccion.estado.set({ cargando: false, error: false, datos }),
      error: () => seccion.estado.set({ cargando: false, error: true, datos: [] }),
    });
  }

  private cancelarPedidos() {
    this.suscripciones.forEach((suscripcion) => suscripcion.unsubscribe());
    this.suscripciones = [];
  }

  private haceDias(dias: number) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - dias);
    return fecha;
  }

  // AAAA-MM-DD con la fecha local: toISOString() usaría UTC y de noche daría el día siguiente
  private aTexto(fecha: Date) {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
  }
}
