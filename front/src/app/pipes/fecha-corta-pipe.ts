import { Pipe, PipeTransform } from '@angular/core';

// Muestra un día AAAA-MM-DD como DD/MM: "2026-11-21" → "21/11".
// Trabaja sobre el texto y no con new Date(): así no se corre un día por la zona horaria.
// Uso en el template: {{ '2026-11-21' | fechaCorta }}
@Pipe({
  name: 'fechaCorta',
})
export class FechaCortaPipe implements PipeTransform {
  transform(valor: string): string {
    const [, mes, dia] = valor.split('-');
    // Si no tiene el formato esperado, se muestra tal cual en vez de romper la pantalla
    if (!mes || !dia) {
      return valor;
    }
    return `${dia}/${mes}`;
  }
}
