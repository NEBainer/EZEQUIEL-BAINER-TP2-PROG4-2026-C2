import { AfterViewInit, Directive, ElementRef, inject, OnDestroy } from '@angular/core';
import { NgControl } from '@angular/forms';
import { Subscription } from 'rxjs';

// Hace que un <textarea> crezca a medida que se escribe, en vez de mostrar una barra de scroll adentro.
// Uso: <textarea appAutoCrecer formControlName="mensaje" rows="3"></textarea>
// El alto mínimo lo siguen dando las filas (rows).
@Directive({
  selector: 'textarea[appAutoCrecer]',
  host: { '(input)': 'ajustar()' },
})
export class AutoCrecer implements AfterViewInit, OnDestroy {
  private elemento = inject<ElementRef<HTMLTextAreaElement>>(ElementRef);
  // El control del formulario reactivo puesto en el mismo textarea (si tiene)
  private control = inject(NgControl, { optional: true, self: true });
  private suscripcion?: Subscription;

  ngAfterViewInit() {
    // Si arranca con texto (ej.: editar un comentario), ya aparece con el alto justo
    this.ajustar();
    // El evento input solo salta cuando escribe el usuario. Cuando el código cambia el valor
    // (ej.: reset() después de publicar), se entera por valueChanges y vuelve a su tamaño.
    this.suscripcion = this.control?.valueChanges?.subscribe(() => this.ajustar());
  }

  ngOnDestroy() {
    this.suscripcion?.unsubscribe();
  }

  ajustar() {
    const caja = this.elemento.nativeElement;
    // Primero se achica (vuelve al alto de rows) para poder medir cuánto ocupa el texto de verdad
    caja.style.height = 'auto';
    // scrollHeight es el alto del contenido; se suman los bordes, que no entran en esa medida
    caja.style.height = `${caja.scrollHeight + caja.offsetHeight - caja.clientHeight}px`;
  }
}
