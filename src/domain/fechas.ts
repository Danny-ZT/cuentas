const dos = (n: number) => String(n).padStart(2, '0');

/** Fecha local de hoy, AAAA-MM-DD */
export function hoy(ahora = new Date()): string {
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
}

/** "2026-12-15" → "2026-12" */
export function mesDe(fecha: string): string {
  return fecha.slice(0, 7);
}

/** Suma (o resta) meses a "AAAA-MM" */
export function moverMes(mes: string, delta: number): string {
  const [a, m] = mes.split('-').map(Number) as [number, number];
  const total = a * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${dos((total % 12) + 1)}`;
}

export function esFechaValida(fecha: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha);
}

/** "2026-12-15" → Date local (sin desfases por zona horaria) */
export function aDate(fecha: string): Date {
  const [a, m, d] = fecha.split('-').map(Number) as [number, number, number?];
  return new Date(a, m - 1, d ?? 1);
}

/** "2026-12" → "diciembre 2026" */
export function nombreMes(mes: string): string {
  const d = aDate(`${mes}-01`);
  return `${d.toLocaleDateString('es-EC', { month: 'long' })} ${d.getFullYear()}`;
}
