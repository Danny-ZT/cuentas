import './styles/app.css';
import { moverMes } from './domain/fechas';
import { pedirAlmacenamientoPersistente } from './data/almacen';
import { $, avisar, iniciarAvisos } from './ui/dom';
import { alCambiar, cargar, estado, type Vista } from './ui/estado';
import { abrirHoja, iniciarHoja } from './ui/hoja';
import { csvDelMes, dibujar, iniciarPresupuesto } from './ui/vistas';

alCambiar(dibujar);
iniciarAvisos();
iniciarHoja();
iniciarPresupuesto();

$('#add').addEventListener('click', () => abrirHoja());
$('#prev').addEventListener('click', () => {
  estado.mes = moverMes(estado.mes, -1);
  dibujar();
});
$('#next').addEventListener('click', () => {
  estado.mes = moverMes(estado.mes, 1);
  dibujar();
});

document.addEventListener('click', (e) => {
  const el = e.target as HTMLElement;
  const ir = el.closest<HTMLElement>('[data-go]');
  if (ir) {
    estado.vista = ir.dataset.go as Vista;
    dibujar();
    window.scrollTo({ top: 0 });
    return;
  }
  const fila = el.closest<HTMLElement>('.row[data-id]');
  if (fila) {
    const m = estado.movimientos.find((x) => x.id === fila.dataset.id);
    if (m) abrirHoja(m);
  }
});

$('#ftype').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-f]');
  const f = b?.dataset.f;
  if (f === 'todos' || f === 'gasto' || f === 'ingreso') {
    estado.filtro = f;
    dibujar();
  }
});
$<HTMLInputElement>('#q').addEventListener('input', (e) => {
  estado.busqueda = (e.target as HTMLInputElement).value;
  dibujar();
});
$('#csv').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(csvDelMes());
    avisar('Copiado. Pégalo en Excel o Google Sheets.');
  } catch {
    avisar('Tu navegador no permitió copiar.');
  }
});

dibujar();
cargar().catch(() => {
  const nota = $('#note');
  nota.textContent = 'No se pudieron leer tus datos guardados en este teléfono.';
  nota.hidden = false;
});
void pedirAlmacenamientoPersistente();

// Funcionar sin internet: registra el service worker solo en la versión publicada.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
