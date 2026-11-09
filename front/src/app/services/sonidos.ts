import { Service } from '@angular/core';

// Efectos de sonido de la app. Un solo reproductor para cada sonido.
@Service()
export class Sonidos {
  private meGusta = new Audio('sonidos/me-gusta.mp3');

  constructor() {
    this.meGusta.volume = 0.5;
  }

  reproducirMeGusta() {
    // Vuelve al principio por si se toca varias veces seguidas
    this.meGusta.currentTime = 0;
    // El navegador puede bloquear el sonido: no es un error que deba frenar el me gusta
    this.meGusta.play().catch(() => undefined);
  }
}
