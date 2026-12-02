import type { Movimiento, Presupuestos } from './tipos';
import { mesDe } from './fechas';

/** Movimientos de un mes, del más reciente al más antiguo */
export function delMes(movs: readonly Movimiento[], mes: string): Movimiento[] {
  return movs
    .filter((m) => mesDe(m.fecha) === mes)
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creado - a.creado);
}

export interface Totales {
  ingresos: number;
  gastos: number;
  saldo: number;
}

export function totales(movs: readonly Movimiento[]): Totales {
  let ingresos = 0;
  let gastos = 0;
  for (const m of movs) {
    if (m.tipo === 'ingreso') ingresos += m.centavos;
    else gastos += m.centavos;
  }
  return { ingresos, gastos, saldo: ingresos - gastos };
}

/** Gasto total por categoría, de mayor a menor */
export function gastosPorCategoria(movs: readonly Movimiento[]): Array<[string, number]> {
  const suma = new Map<string, number>();
  for (const m of movs) {
    if (m.tipo === 'gasto') suma.set(m.categoria, (suma.get(m.categoria) ?? 0) + m.centavos);
  }
  return [...suma.entries()].sort((a, b) => b[1] - a[1]);
}

export interface EstadoPresupuesto {
  limite: number;
  gastado: number;
  /** Positivo: lo que queda. Negativo: cuánto se pasó. */
  restante: number;
  excedido: boolean;
  /** 0–100, para dibujar la barra */
  porcentaje: number;
}

export function estadoPresupuesto(limite: number, gastado: number): EstadoPresupuesto {
  const restante = limite - gastado;
  return {
    limite,
    gastado,
    restante,
    excedido: limite > 0 && gastado > limite,
    porcentaje: limite > 0 ? Math.min(100, (gastado / limite) * 100) : 0,
  };
}

export function totalPresupuestado(p: Presupuestos): number {
  return Object.values(p).reduce((a, b) => a + b, 0);
}

/** Movimientos agrupados por día, conservando el orden recibido */
export function agruparPorDia(movs: readonly Movimiento[]): Array<[string, Movimiento[]]> {
  const dias = new Map<string, Movimiento[]>();
  for (const m of movs) {
    const lista = dias.get(m.fecha);
    if (lista) lista.push(m);
    else dias.set(m.fecha, [m]);
  }
  return [...dias.entries()];
}
