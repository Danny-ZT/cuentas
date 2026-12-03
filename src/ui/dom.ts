/** Busca un elemento que debe existir en index.html */
export function $<T extends HTMLElement = HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Falta el elemento ${selector} en index.html`);
  return el;
}

/** Escapa texto escrito por la persona antes de meterlo en HTML */
export function esc(valor: unknown): string {
  return String(valor ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
  );
}

let temporizador: number | undefined;
let alDeshacer: (() => void) | null = null;

/** Mensaje corto abajo de la pantalla, con botón opcional de deshacer */
export function avisar(mensaje: string, deshacer?: () => void): void {
  $('#tMsg').textContent = mensaje;
  alDeshacer = deshacer ?? null;
  $('#tBtn').hidden = !deshacer;
  const toast = $('#toast');
  toast.classList.add('on');
  window.clearTimeout(temporizador);
  temporizador = window.setTimeout(() => toast.classList.remove('on'), deshacer ? 6000 : 3500);
}

export function iniciarAvisos(): void {
  $('#tBtn').addEventListener('click', () => {
    const f = alDeshacer;
    $('#toast').classList.remove('on');
    f?.();
  });
}
