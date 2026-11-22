import { IsDateString, Matches } from 'class-validator';

// Parámetros de la URL de todas las estadísticas: GET /estadisticas/...?desde=2026-11-01&hasta=2026-11-21
// Los dos son obligatorios. Que "desde" no sea posterior a "hasta" lo controla el service.
export class LapsoDto {
  // @Matches exige solo el día (sin hora); strict rechaza fechas que no existen, como 2026-02-31
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'desde tiene que tener el formato AAAA-MM-DD' })
  @IsDateString({ strict: true }, { message: 'desde no es una fecha válida' })
  desde: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'hasta tiene que tener el formato AAAA-MM-DD' })
  @IsDateString({ strict: true }, { message: 'hasta no es una fecha válida' })
  hasta: string;
}
