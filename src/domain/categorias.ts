import type { Tipo } from './tipos';

export interface Categoria {
  id: string;
  nombre: string;
  color: string;
  tipo: Tipo;
}

export const CATEGORIAS: readonly Categoria[] = [
  { id: 'comida', nombre: 'Comida', color: '#ffd166', tipo: 'gasto' },
  { id: 'transporte', nombre: 'Transporte', color: '#8fd3ff', tipo: 'gasto' },
  { id: 'casa', nombre: 'Casa y arriendo', color: '#b69cff', tipo: 'gasto' },
  { id: 'servicios', nombre: 'Servicios básicos', color: '#7ee0c3', tipo: 'gasto' },
  { id: 'salud', nombre: 'Salud', color: '#ff8fa3', tipo: 'gasto' },
  { id: 'educacion', nombre: 'Educación', color: '#6ea8ff', tipo: 'gasto' },
  { id: 'ocio', nombre: 'Salidas y ocio', color: '#ffa26b', tipo: 'gasto' },
  { id: 'ropa', nombre: 'Ropa', color: '#f78fd1', tipo: 'gasto' },
  { id: 'deudas', nombre: 'Deudas y tarjetas', color: '#c6e377', tipo: 'gasto' },
  { id: 'otros_g', nombre: 'Otros gastos', color: '#a0b4c8', tipo: 'gasto' },
  { id: 'sueldo', nombre: 'Sueldo', color: '#8fd3ff', tipo: 'ingreso' },
  { id: 'negocio', nombre: 'Negocio o ventas', color: '#7ee0c3', tipo: 'ingreso' },
  { id: 'extra', nombre: 'Ingreso extra', color: '#ffd166', tipo: 'ingreso' },
  { id: 'otros_i', nombre: 'Otros ingresos', color: '#a0b4c8', tipo: 'ingreso' },
];

const SIN_CATEGORIA: Categoria = { id: '', nombre: 'Sin categoría', color: '#a0b4c8', tipo: 'gasto' };
const POR_ID = new Map(CATEGORIAS.map((c) => [c.id, c]));

export function categoria(id: string): Categoria {
  return POR_ID.get(id) ?? { ...SIN_CATEGORIA, id };
}

export function categoriasDe(tipo: Tipo): Categoria[] {
  return CATEGORIAS.filter((c) => c.tipo === tipo);
}

export function esCategoriaValida(id: string, tipo?: Tipo): boolean {
  const c = POR_ID.get(id);
  return !!c && (tipo === undefined || c.tipo === tipo);
}
