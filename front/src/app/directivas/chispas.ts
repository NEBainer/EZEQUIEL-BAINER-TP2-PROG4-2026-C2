import { Directive, ElementRef, inject } from '@angular/core';

// Hacia dónde sale cada destello, en píxeles
const DESTINOS = [
  [-46, -24],
  [46, -24],
  [-60, 10],
  [60, 10],
  [-30, 30],
  [30, 30],
];

// Al tocar el botón, suelta destellos desde su centro. Uso: <button appChispas>
@Directive({
  selector: '[appChispas]',
  host: { '(click)': 'lanzar()' },
})
export class Chispas {
  private elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  lanzar() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    // Van en el body porque el botón recorta todo lo que se sale de sus bordes
    const { left, top, width, height } = this.elemento.nativeElement.getBoundingClientRect();
    for (const [x, y] of DESTINOS) {
      const chispa = document.createElement('span');
      chispa.className = 'chispa';
      chispa.style.left = `${left + width / 2}px`;
      chispa.style.top = `${top + height / 2}px`;
      chispa.style.setProperty('--x', `${x}px`);
      chispa.style.setProperty('--y', `${y}px`);
      chispa.addEventListener('animationend', () => chispa.remove());
      document.body.appendChild(chispa);
    }
  }
}
