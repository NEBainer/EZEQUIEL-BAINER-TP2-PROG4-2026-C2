import { Component, input } from '@angular/core';

// Spinner pixelado de la app: ocho cuadraditos en ronda que giran a saltos, como los juegos viejos.
// Es solo visual: el texto que acompaña ("Cargando…", "Ingresando…") lo pone cada pantalla.
@Component({
  selector: 'app-spinner',
  styleUrl: './spinner.css',
  templateUrl: './spinner.html',
})
export class Spinner {
  // Lado del spinner en píxeles; los cuadraditos y la ronda se calculan a partir de este valor
  tamano = input(56);

  cuadros = [0, 1, 2, 3, 4, 5, 6, 7];
}
