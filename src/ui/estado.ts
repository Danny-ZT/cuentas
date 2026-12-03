import type { Movimiento, Presupuestos, Tipo } from '../domain/tipos';
import { hoy, mesDe } from '../domain/fechas';
import * as almacen from '../data/almacen';

export type Vista = 'inicio' | 'movs' | 'pres';

/** Todo lo que la app recuerda mientras está abierta */
export const estado = {
  mes: mesDe(hoy()),
  vista: 'inicio' as Vista,
  filtro: 'todos' as 'todos' | Tipo,
  busqueda: '',
  movimientos: [] as Movimiento[],
  presupuestos: {} as Presupuestos,
};

type Oyente = () => void;
const oyentes: Oyente[] = [];

/** Avisa a las pantallas que algo cambió para que se vuelvan a dibujar */
export function alCambiar(f: Oyente): void {
  oyentes.push(f);
}
export function cambio(): void {
  for (const f of oyentes) f();
}

export async function cargar(): Promise<void> {
  const [movs, pres] = await Promise.all([almacen.listarMovimientos(), almacen.leerPresupuestos()]);
  estado.movimientos = movs;
  estado.presupuestos = pres;
  cambio();
}

export async function guardar(m: Movimiento): Promise<void> {
  await almacen.guardarMovimiento(m);
  estado.movimientos = estado.movimientos.filter((x) => x.id !== m.id).concat(m);
  cambio();
}

export async function borrar(id: string): Promise<void> {
  await almacen.borrarMovimiento(id);
  estado.movimientos = estado.movimientos.filter((x) => x.id !== id);
  cambio();
}

export async function fijarPresupuesto(categoria: string, centavos: number): Promise<void> {
  const nuevo = { ...estado.presupuestos };
  if (centavos > 0) nuevo[categoria] = centavos;
  else delete nuevo[categoria];
  await almacen.guardarPresupuestos(nuevo);
  estado.presupuestos = nuevo;
  cambio();
}
