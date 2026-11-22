import { AfterViewInit, Component, ElementRef, inject, input, OnDestroy } from '@angular/core';
import Chart from 'chart.js/auto';
import { Dato, TipoGrafico } from '../../interfaces/estadistica';
import { FechaCortaPipe } from '../../pipes/fecha-corta-pipe';

// Dibuja un gráfico de chart.js (D-15) con los datos que le pasa la página.
// No pide nada al back: solo dibuja. Sirve para los 3 gráficos porque todos usan el mismo formato (Dato).
// La página lo muestra con @if cuando terminan de llegar los datos: si cambia el lapso,
// el componente se destruye y se vuelve a crear, así que alcanza con dibujar una vez.
@Component({
  selector: 'app-grafico',
  imports: [FechaCortaPipe],
  styleUrl: './grafico.css',
  templateUrl: './grafico.html',
})
export class Grafico implements AfterViewInit, OnDestroy {
  // El elemento <app-grafico> en el HTML real, como en las directivas: de ahí se busca el <canvas>
  private elemento = inject(ElementRef);
  private grafico?: Chart;

  tipo = input.required<TipoGrafico>();
  datos = input.required<Dato[]>();
  // Texto para el lector de pantalla: un canvas es una imagen y no tiene texto propio
  descripcion = input.required<string>();
  // Encabezado de la primera columna de la tabla ("Usuario", "Día", "Publicación")
  columna = input.required<string>();

  // ngAfterViewInit y no ngOnInit: recién acá existe el <canvas> del template
  ngAfterViewInit() {
    const lienzo = this.elemento.nativeElement.querySelector('canvas');
    this.grafico = new Chart(lienzo, this.configuracion());
  }

  // Si no se destruye, chart.js sigue escuchando el tamaño de la ventana aunque ya no se vea
  ngOnDestroy() {
    this.grafico?.destroy();
  }

  private configuracion() {
    // Los colores salen de los tokens de styles.css: el gráfico usa la misma paleta que la app
    const estilos = getComputedStyle(document.documentElement);
    const token = (nombre: string) => estilos.getPropertyValue(nombre).trim();

    const esTorta = this.tipo() === 'doughnut';
    // En la línea, las etiquetas son días: se muestran cortas con el mismo pipe del template
    const fechaCorta = new FechaCortaPipe();
    const etiquetas = this.datos().map((dato) =>
      this.tipo() === 'line' ? fechaCorta.transform(dato.etiqueta) : dato.etiqueta,
    );

    Chart.defaults.font.family = token('--fuente-texto');
    Chart.defaults.color = token('--color-texto-suave');

    return {
      type: this.tipo(),
      data: {
        labels: etiquetas,
        datasets: [
          {
            label: 'Cantidad',
            data: this.datos().map((dato) => dato.cantidad),
            // Una sola serie (barras y línea): un solo color. Torta: un color por porción
            backgroundColor: esTorta
              ? ['--grafico-1', '--grafico-2', '--grafico-3', '--grafico-4', '--grafico-5'].map(token)
              : token('--color-accion'),
            borderColor: esTorta ? token('--color-superficie') : token('--color-accion'),
            borderWidth: 2,
            borderRadius: this.tipo() === 'bar' ? 4 : 0,
            maxBarThickness: 48,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        // El alto lo da el CSS del contenedor, no una proporción fija
        maintainAspectRatio: false,
        plugins: {
          // Con una sola serie el título ya dice qué es; la torta necesita saber qué color es cada publicación
          legend: { display: esTorta, position: 'bottom' as const },
        },
        scales: esTorta
          ? {}
          : {
              x: { grid: { display: false } },
              // Desde 0 y sin decimales: se cuentan publicaciones y comentarios enteros
              y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: token('--color-borde-suave') } },
            },
      },
    };
  }
}
