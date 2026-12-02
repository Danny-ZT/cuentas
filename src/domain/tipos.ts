export type Tipo = 'gasto' | 'ingreso';

/**
 * Un gasto o un ingreso.
 * Los montos se guardan en CENTAVOS (enteros) para evitar errores de
 * redondeo: $12,50 se guarda como 1250.
 */
export interface Movimiento {
  id: string;
  tipo: Tipo;
  centavos: number;
  categoria: string;
  nota: string;
  /** Fecha local en formato AAAA-MM-DD */
  fecha: string;
  /** Marca de tiempo de creación (ms), para ordenar dentro del mismo día */
  creado: number;
}

/** Límite mensual por categoría de gasto, en centavos. */
export type Presupuestos = Record<string, number>;
