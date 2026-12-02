import { describe, expect, it } from 'vitest';
import type { Movimiento } from '../src/domain/tipos';
import { moverMes } from '../src/domain/fechas';
import { agruparPorDia, delMes, estadoPresupuesto, gastosPorCategoria, totales } from '../src/domain/resumen';

let n = 0;
const mov = (p: Partial<Movimiento>): Movimiento => ({
  id: `m${++n}`,
  tipo: 'gasto',
  centavos: 100,
  categoria: 'comida',
  nota: '',
  fecha: '2026-12-01',
  creado: n,
  ...p,
});

const ejemplo = [
  mov({ tipo: 'ingreso', centavos: 50000, categoria: 'sueldo', fecha: '2026-12-01' }),
  mov({ centavos: 1250, categoria: 'comida', fecha: '2026-12-02' }),
  mov({ centavos: 3000, categoria: 'transporte', fecha: '2026-12-02' }),
  mov({ centavos: 800, categoria: 'comida', fecha: '2026-12-03' }),
  mov({ centavos: 9999, categoria: 'comida', fecha: '2026-11-30' }),
];

describe('delMes', () => {
  it('filtra por mes y ordena del más reciente al más antiguo', () => {
    const lista = delMes(ejemplo, '2026-12');
    expect(lista).toHaveLength(4);
    expect(lista.map((m) => m.fecha)).toEqual(['2026-12-03', '2026-12-02', '2026-12-02', '2026-12-01']);
  });
});

describe('totales', () => {
  it('suma ingresos, gastos y saldo', () => {
    expect(totales(delMes(ejemplo, '2026-12'))).toEqual({ ingresos: 50000, gastos: 5050, saldo: 44950 });
  });
  it('un mes vacío da cero', () => {
    expect(totales([])).toEqual({ ingresos: 0, gastos: 0, saldo: 0 });
  });
});

describe('gastosPorCategoria', () => {
  it('agrupa solo gastos, de mayor a menor', () => {
    expect(gastosPorCategoria(delMes(ejemplo, '2026-12'))).toEqual([
      ['transporte', 3000],
      ['comida', 2050],
    ]);
  });
});

describe('estadoPresupuesto', () => {
  it('calcula lo que queda', () => {
    expect(estadoPresupuesto(10000, 2500)).toMatchObject({ restante: 7500, excedido: false, porcentaje: 25 });
  });
  it('marca cuando se pasa del límite', () => {
    expect(estadoPresupuesto(10000, 12000)).toMatchObject({ restante: -2000, excedido: true, porcentaje: 100 });
  });
  it('sin límite no hay barra', () => {
    expect(estadoPresupuesto(0, 500)).toMatchObject({ excedido: false, porcentaje: 0 });
  });
});

describe('agruparPorDia', () => {
  it('mantiene el orden y agrupa por fecha', () => {
    const dias = agruparPorDia(delMes(ejemplo, '2026-12'));
    expect(dias.map(([d, l]) => [d, l.length])).toEqual([
      ['2026-12-03', 1],
      ['2026-12-02', 2],
      ['2026-12-01', 1],
    ]);
  });
});

describe('moverMes', () => {
  it('cruza el cambio de año', () => {
    expect(moverMes('2026-12', 1)).toBe('2027-01');
    expect(moverMes('2026-01', -1)).toBe('2025-12');
    expect(moverMes('2026-06', 0)).toBe('2026-06');
  });
});
