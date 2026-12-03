import type { Movimiento, Tipo } from '../domain/tipos';
import { categoriasDe, esCategoriaValida } from '../domain/categorias';
import { aTexto, leerMonto } from '../domain/dinero';
import { esFechaValida, hoy, mesDe } from '../domain/fechas';
import { nuevoId } from '../data/almacen';
import { $, avisar } from './dom';
import { borrar, cambio, estado, guardar } from './estado';

/** Hoja que sube desde abajo para agregar o editar un movimiento */

let actual = { tipo: 'gasto' as Tipo, categoria: 'comida', id: null as string | null, creado: 0 };

function dibujarCategorias(): void {
  if (!esCategoriaValida(actual.categoria, actual.tipo)) {
    actual.categoria = categoriasDe(actual.tipo)[0]?.id ?? '';
  }
  for (const b of document.querySelectorAll<HTMLButtonElement>('#stype button')) {
    b.setAttribute('aria-pressed', String(b.dataset.t === actual.tipo));
  }
  $('#sCats').innerHTML = categoriasDe(actual.tipo)
    .map(
      (c) =>
        `<button type="button" class="chip" data-c="${c.id}" aria-pressed="${c.id === actual.categoria}"><span class="dot" style="background:${c.color}"></span>${c.nombre}</button>`,
    )
    .join('');
}

export function abrirHoja(m?: Movimiento): void {
  actual = m
    ? { tipo: m.tipo, categoria: m.categoria, id: m.id, creado: m.creado }
    : { tipo: 'gasto', categoria: 'comida', id: null, creado: 0 };
  $('#sTitle').textContent = m ? 'Editar movimiento' : 'Nuevo movimiento';
  $<HTMLInputElement>('#sAmt').value = m ? aTexto(m.centavos) : '';
  $<HTMLInputElement>('#sDate').value = m ? m.fecha : estado.mes === mesDe(hoy()) ? hoy() : `${estado.mes}-01`;
  $<HTMLInputElement>('#sNote').value = m ? m.nota : '';
  $('#sErr').textContent = '';
  $('#sDel').hidden = !m;
  dibujarCategorias();
  $('#ov').classList.add('on');
  window.setTimeout(() => $('#sAmt').focus(), 60);
}

function cerrarHoja(): void {
  $('#ov').classList.remove('on');
}

async function enviar(e: SubmitEvent): Promise<void> {
  e.preventDefault();
  const centavos = leerMonto($<HTMLInputElement>('#sAmt').value);
  if (!centavos) {
    $('#sErr').textContent = 'Escribe un monto mayor a 0.';
    $('#sAmt').focus();
    return;
  }
  const fechaEscrita = $<HTMLInputElement>('#sDate').value;
  const m: Movimiento = {
    id: actual.id ?? nuevoId(),
    tipo: actual.tipo,
    centavos,
    categoria: actual.categoria,
    nota: $<HTMLInputElement>('#sNote').value.trim().slice(0, 120),
    fecha: esFechaValida(fechaEscrita) ? fechaEscrita : hoy(),
    creado: actual.creado || Date.now(),
  };
  const editando = actual.id !== null;
  cerrarHoja();
  estado.mes = mesDe(m.fecha);
  try {
    await guardar(m);
    avisar(editando ? 'Cambios guardados' : m.tipo === 'ingreso' ? 'Ingreso anotado' : 'Gasto anotado');
  } catch {
    cambio();
    avisar('No se pudo guardar. Inténtalo de nuevo.');
  }
}

async function eliminar(): Promise<void> {
  const m = estado.movimientos.find((x) => x.id === actual.id);
  cerrarHoja();
  if (!m) return;
  const copia = { ...m };
  try {
    await borrar(m.id);
    avisar('Movimiento borrado', () => {
      guardar(copia).catch(() => avisar('No se pudo deshacer.'));
    });
  } catch {
    avisar('No se pudo borrar.');
  }
}

export function iniciarHoja(): void {
  $<HTMLFormElement>('#sheet').addEventListener('submit', (e) => void enviar(e));
  $('#sDel').addEventListener('click', () => void eliminar());
  $('#sCancel').addEventListener('click', cerrarHoja);
  $('#ov').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) cerrarHoja();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarHoja();
  });
  $('#stype').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-t]');
    if (b?.dataset.t === 'gasto' || b?.dataset.t === 'ingreso') {
      actual.tipo = b.dataset.t;
      dibujarCategorias();
    }
  });
  $('#sCats').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-c]');
    if (b?.dataset.c) {
      actual.categoria = b.dataset.c;
      dibujarCategorias();
    }
  });
}
