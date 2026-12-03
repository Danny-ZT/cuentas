import type { Movimiento } from '../domain/tipos';
import { categoria, categoriasDe } from '../domain/categorias';
import { aTexto, formatear, leerMonto } from '../domain/dinero';
import { aDate, nombreMes } from '../domain/fechas';
import {
  agruparPorDia,
  delMes,
  estadoPresupuesto,
  gastosPorCategoria,
  totalPresupuestado,
  totales,
} from '../domain/resumen';
import { $, avisar, esc } from './dom';
import { estado, fijarPresupuesto } from './estado';

function fila(m: Movimiento): string {
  const c = categoria(m.categoria);
  const ingreso = m.tipo === 'ingreso';
  const detalle = m.nota || aDate(m.fecha).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' });
  return `<button class="row" data-id="${esc(m.id)}">
    <span class="av" style="background:${c.color}">${esc(c.nombre[0])}</span>
    <span class="tx">${esc(c.nombre)}<small>${esc(detalle)}</small></span>
    <span class="am ${ingreso ? 'in' : 'out'}">${ingreso ? '+' : '−'}${esc(formatear(m.centavos))}</span>
  </button>`;
}

export function dibujar(): void {
  $('#mlabel').textContent = nombreMes(estado.mes);
  const lista = delMes(estado.movimientos, estado.mes);
  const t = totales(lista);

  const saldo = $('#bal');
  saldo.textContent = formatear(t.saldo);
  saldo.classList.toggle('neg', t.saldo < 0);
  $('#inc').textContent = formatear(t.ingresos);
  $('#out').textContent = formatear(t.gastos);

  const pct = t.ingresos > 0 ? Math.min(100, (t.gastos / t.ingresos) * 100) : t.gastos > 0 ? 100 : 0;
  $('#meter').classList.toggle('none', t.ingresos === 0 && t.gastos === 0);
  $('#meterI').style.width = `${pct}%`;
  $('#cap').textContent =
    t.ingresos > 0
      ? t.gastos > t.ingresos
        ? `Gastaste ${formatear(t.gastos - t.ingresos)} más de lo que entró.`
        : `Has gastado el ${Math.round((t.gastos / t.ingresos) * 100)}% de lo que entró.`
      : t.gastos > 0
        ? 'Aún no registras ingresos este mes.'
        : 'Empieza anotando tu sueldo o tu primer gasto con el botón +.';

  for (const s of document.querySelectorAll<HTMLElement>('[data-v]')) s.hidden = s.dataset.v !== estado.vista;
  for (const b of document.querySelectorAll<HTMLElement>('nav [data-go]')) {
    if (b.dataset.go === estado.vista) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  }

  if (estado.vista === 'inicio') dibujarInicio(lista, t.gastos);
  if (estado.vista === 'movs') dibujarMovimientos(lista);
  if (estado.vista === 'pres') dibujarPresupuesto(lista);
}

function dibujarInicio(lista: Movimiento[], gastos: number): void {
  const filas = gastosPorCategoria(lista);
  const max = filas[0]?.[1] ?? 1;
  $('#cats').innerHTML = filas.length
    ? filas
        .map(([id, v]) => {
          const c = categoria(id);
          return `<div class="cat"><div class="top"><span class="nm"><span class="dot" style="background:${c.color}"></span>${esc(c.nombre)}</span><span><b>${esc(formatear(v))}</b><small>${Math.round((v / gastos) * 100)}%</small></span></div><div class="track"><i style="width:${((v / max) * 100).toFixed(1)}%;background:${c.color}"></i></div></div>`;
        })
        .join('')
    : '<div class="empty">Sin gastos este mes.</div>';

  const tope = totalPresupuestado(estado.presupuestos);
  $('#budLine').textContent = tope > 0 ? `Presupuesto del mes: usaste ${formatear(gastos)} de ${formatear(tope)}.` : '';

  $('#recent').innerHTML = lista.length
    ? lista.slice(0, 5).map(fila).join('') +
      (lista.length > 5 ? `<button class="link" data-go="movs">Ver los ${lista.length} movimientos</button>` : '')
    : `<div class="empty">Aún no hay movimientos en ${esc(nombreMes(estado.mes))}.<br>Toca + para agregar el primero.</div>`;
}

function dibujarMovimientos(lista: Movimiento[]): void {
  for (const b of document.querySelectorAll<HTMLElement>('#ftype button')) {
    b.setAttribute('aria-pressed', String(b.dataset.f === estado.filtro));
  }
  const q = estado.busqueda.trim().toLowerCase();
  const visibles = lista.filter(
    (m) =>
      (estado.filtro === 'todos' || m.tipo === estado.filtro) &&
      (!q || m.nota.toLowerCase().includes(q) || categoria(m.categoria).nombre.toLowerCase().includes(q)),
  );
  if (!visibles.length) {
    $('#list').innerHTML = `<div class="empty">${lista.length ? 'Nada coincide con tu búsqueda.' : 'Aún no hay movimientos este mes.'}</div>`;
    return;
  }
  $('#list').innerHTML = agruparPorDia(visibles)
    .map(([dia, movs]) => {
      const neto = movs.reduce((a, m) => a + (m.tipo === 'ingreso' ? m.centavos : -m.centavos), 0);
      const nombre = aDate(dia).toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'short' });
      return `<div class="day"><span>${esc(nombre)}</span><span>${esc(formatear(neto))}</span></div>${movs.map(fila).join('')}`;
    })
    .join('');
}

let presupuestoArmado = false;

function dibujarPresupuesto(lista: Movimiento[]): void {
  const cats = categoriasDe('gasto');
  if (!presupuestoArmado) {
    $('#presList').innerHTML = cats
      .map(
        (c) => `<div class="pr"><div class="top"><span class="nm"><span class="dot" style="background:${c.color}"></span>${c.nombre}</span><label class="money"><span>$</span><input inputmode="decimal" data-b="${c.id}" placeholder="Sin límite" aria-label="Límite para ${c.nombre}"></label></div><div class="track"><i id="pb-${c.id}" style="width:0"></i></div><div class="msg" id="pm-${c.id}"></div></div>`,
      )
      .join('');
    presupuestoArmado = true;
  }
  const gastado = new Map(gastosPorCategoria(lista));
  let topeTotal = 0;
  let usadoTotal = 0;
  for (const c of cats) {
    const limite = estado.presupuestos[c.id] ?? 0;
    const e = estadoPresupuesto(limite, gastado.get(c.id) ?? 0);
    const input = $<HTMLInputElement>(`[data-b="${c.id}"]`);
    if (document.activeElement !== input) input.value = limite ? aTexto(limite) : '';
    const barra = $(`#pb-${c.id}`);
    barra.style.width = `${e.porcentaje}%`;
    barra.style.background = e.excedido ? 'var(--pink)' : c.color;
    const msg = $(`#pm-${c.id}`);
    if (limite) {
      topeTotal += limite;
      usadoTotal += e.gastado;
      msg.innerHTML = e.excedido
        ? `Gastado ${esc(formatear(e.gastado))} · <span class="out">te pasaste por ${esc(formatear(-e.restante))}</span>`
        : `Gastado ${esc(formatear(e.gastado))} · te quedan ${esc(formatear(e.restante))}`;
    } else {
      msg.textContent = e.gastado ? `Gastado ${formatear(e.gastado)} · sin límite` : 'Sin límite';
    }
  }
  const total = estadoPresupuesto(topeTotal, usadoTotal);
  $('#presSum').innerHTML = topeTotal
    ? `<div class="lbl">Usado de tu presupuesto en ${esc(nombreMes(estado.mes))}</div><b class="${total.excedido ? 'out' : ''}">${esc(formatear(usadoTotal))}</b> <span class="lbl">de ${esc(formatear(topeTotal))}</span><div class="track"><i style="width:${total.porcentaje.toFixed(1)}%;background:${total.excedido ? 'var(--pink)' : 'var(--sky)'}"></i></div>`
    : '<div class="lbl">Aún no tienes límites.</div>Escribe cuánto quieres gastar como máximo en cada categoría.';
}

export function iniciarPresupuesto(): void {
  $('#presList').addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const id = input.dataset.b;
    if (!id) return;
    const texto = input.value.trim();
    const centavos = texto ? leerMonto(texto) : 0;
    if (centavos === null) {
      const previo = estado.presupuestos[id];
      input.value = previo ? aTexto(previo) : '';
      avisar('Escribe un número, por ejemplo 150');
      return;
    }
    if ((estado.presupuestos[id] ?? 0) === centavos) return;
    fijarPresupuesto(id, centavos).catch(() => avisar('No se pudo guardar el presupuesto.'));
  });
}

export function csvDelMes(): string {
  const lista = delMes(estado.movimientos, estado.mes).reverse();
  const celda = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return ['fecha,tipo,categoria,monto,nota']
    .concat(
      lista.map((m) =>
        [m.fecha, m.tipo, celda(categoria(m.categoria).nombre), (m.centavos / 100).toFixed(2), celda(m.nota)].join(','),
      ),
    )
    .join('\n');
}
