// Un punto de cualquier estadística, tal como lo devuelve el back (mismo formato en las 3 rutas).
// etiqueta: nombre de usuario, día (AAAA-MM-DD) o título de la publicación, según el gráfico.
export interface Dato {
  etiqueta: string;
  cantidad: number;
}

// Tipos de gráfico que usa el panel: barras, línea y torta (chart.js los llama así)
export type TipoGrafico = 'bar' | 'line' | 'doughnut';
