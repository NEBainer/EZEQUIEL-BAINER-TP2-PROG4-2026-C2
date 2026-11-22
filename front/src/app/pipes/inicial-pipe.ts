import { Pipe, PipeTransform } from '@angular/core';

// Primera letra en mayúscula de un nombre: se muestra en el avatar cuando el usuario no tiene foto.
// Uso en el template: {{ usuario.nombreUsuario | inicial }} → "ana" se muestra "A"
@Pipe({
  name: 'inicial',
})
export class InicialPipe implements PipeTransform {
  transform(nombre: string): string {
    return nombre.charAt(0).toUpperCase();
  }
}
