import { Component, computed, input } from '@angular/core';

// Dibujo del corazón: cada X es un píxel
const DIBUJO = [
  '..XX...XX..',
  '.XXXX.XXXX.',
  'XXXXXXXXXXX',
  'XXXXXXXXXXX',
  '.XXXXXXXXX.',
  '..XXXXXXX..',
  '...XXXXX...',
  '....XXX....',
  '.....X.....',
];

const hayPixel = (x: number, y: number) => DIBUJO[y]?.[x] === 'X';

interface Pixel {
  x: number;
  y: number;
  borde: boolean;
  brillo: boolean;
}

const PIXELES: Pixel[] = DIBUJO.flatMap((fila, y) =>
  [...fila].flatMap((celda, x) =>
    celda === 'X'
      ? [
          {
            x,
            y,
            borde: !hayPixel(x, y - 1) || !hayPixel(x, y + 1) || !hayPixel(x - 1, y) || !hayPixel(x + 1, y),
            brillo: (x === 2 && y === 2) || (x === 3 && y === 1),
          },
        ]
      : [],
  ),
);

// Corazón pixelado: solo el contorno si está vacío, rojo con brillo si está lleno
@Component({
  selector: 'app-corazon',
  templateUrl: './corazon.html',
})
export class Corazon {
  lleno = input(false);
  ancho = input(22);

  alto = computed(() => Math.round((this.ancho() * 9) / 11));
  pixeles = computed(() => (this.lleno() ? PIXELES : PIXELES.filter((pixel) => pixel.borde)));
}
