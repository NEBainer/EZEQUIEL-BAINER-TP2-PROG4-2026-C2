import { AbstractControl, ValidationErrors } from '@angular/forms';

const TAMANO_MAXIMO_IMAGEN = 2 * 1024 * 1024; // 2 MB, el mismo límite que el back

// Para campos de archivo opcionales: si eligieron uno, tiene que ser una imagen de hasta 2 MB
export function imagenValida(control: AbstractControl<File | null>): ValidationErrors | null {
  const archivo = control.value;
  if (!archivo) {
    return null;
  }
  if (!archivo.type.startsWith('image/')) {
    return { noEsImagen: true };
  }
  return archivo.size > TAMANO_MAXIMO_IMAGEN ? { muyGrande: true } : null;
}
