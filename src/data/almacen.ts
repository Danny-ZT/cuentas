import type { Movimiento, Presupuestos } from '../domain/tipos';
import { esCategoriaValida } from '../domain/categorias';
import { esFechaValida, hoy } from '../domain/fechas';

/**
 * Guarda los datos en el propio teléfono (IndexedDB).
 * Nada sale del dispositivo. El resto de la app solo usa estas funciones,
 * así que más adelante se puede cambiar por almacenamiento en la nube
 * sin tocar las pantallas.
 */

const NOMBRE_BD = 'cuentas';
const VERSION_BD = 1;
const MOVS = 'movimientos';
const AJUSTES = 'ajustes';

let bd: Promise<IDBDatabase> | null = null;

function abrir(): Promise<IDBDatabase> {
  bd ??= new Promise((resolver, rechazar) => {
    const pedido = indexedDB.open(NOMBRE_BD, VERSION_BD);
    pedido.onupgradeneeded = () => {
      const db = pedido.result;
      if (!db.objectStoreNames.contains(MOVS)) db.createObjectStore(MOVS, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(AJUSTES)) db.createObjectStore(AJUSTES);
    };
    pedido.onsuccess = () => resolver(pedido.result);
    pedido.onerror = () => rechazar(pedido.error);
  });
  return bd;
}

async function operar<T>(
  almacen: string,
  modo: IDBTransactionMode,
  accion: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await abrir();
  return new Promise((resolver, rechazar) => {
    const tx = db.transaction(almacen, modo);
    const pedido = accion(tx.objectStore(almacen));
    tx.oncomplete = () => resolver(pedido.result);
    tx.onerror = () => rechazar(tx.error);
    tx.onabort = () => rechazar(tx.error);
  });
}

/** Limpia un registro leído de la base, por si viene incompleto o dañado. */
function limpiar(v: unknown): Movimiento | null {
  if (!v || typeof v !== 'object') return null;
  const r = v as Record<string, unknown>;
  const tipo = r.tipo === 'ingreso' ? 'ingreso' : 'gasto';
  const centavos = Math.round(Math.abs(Number(r.centavos)));
  if (typeof r.id !== 'string' || !Number.isFinite(centavos) || centavos <= 0) return null;
  return {
    id: r.id,
    tipo,
    centavos,
    categoria: typeof r.categoria === 'string' ? r.categoria : '',
    nota: typeof r.nota === 'string' ? r.nota.slice(0, 120) : '',
    fecha: typeof r.fecha === 'string' && esFechaValida(r.fecha) ? r.fecha : hoy(),
    creado: Number(r.creado) || 0,
  };
}

export async function listarMovimientos(): Promise<Movimiento[]> {
  const todos = await operar<unknown[]>(MOVS, 'readonly', (s) => s.getAll());
  return todos.map(limpiar).filter((m): m is Movimiento => m !== null);
}

export async function guardarMovimiento(m: Movimiento): Promise<void> {
  await operar(MOVS, 'readwrite', (s) => s.put(m));
}

export async function borrarMovimiento(id: string): Promise<void> {
  await operar(MOVS, 'readwrite', (s) => s.delete(id));
}

export async function leerPresupuestos(): Promise<Presupuestos> {
  const v = await operar<unknown>(AJUSTES, 'readonly', (s) => s.get('presupuestos'));
  const limpio: Presupuestos = {};
  if (v && typeof v === 'object') {
    for (const [k, n] of Object.entries(v as Record<string, unknown>)) {
      const c = Math.round(Number(n));
      if (esCategoriaValida(k, 'gasto') && c > 0) limpio[k] = c;
    }
  }
  return limpio;
}

export async function guardarPresupuestos(p: Presupuestos): Promise<void> {
  await operar(AJUSTES, 'readwrite', (s) => s.put({ ...p }, 'presupuestos'));
}

/** Pide al navegador que no borre los datos si el teléfono se queda sin espacio. */
export async function pedirAlmacenamientoPersistente(): Promise<void> {
  try {
    await navigator.storage?.persist?.();
  } catch {
    /* no todos los navegadores lo permiten */
  }
}

export function nuevoId(): string {
  return crypto.randomUUID?.() ?? `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
