const FORMATO = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });

/** 1250 → "$12,50" y -1250 → "-$12,50" (formato de Ecuador, dólares) */
export function formatear(centavos: number): string {
  const texto = FORMATO.format(Math.abs(centavos) / 100);
  return centavos < 0 ? `-${texto}` : texto;
}

/**
 * Convierte lo que escribe la persona en centavos.
 * Acepta coma o punto como decimal y separadores de miles:
 * "12,50" "12.50" "1.234,56" "1,234.56" "$ 20" → centavos.
 * Devuelve null si no es un monto mayor a cero.
 */
export function leerMonto(texto: string): number | null {
  let s = texto.trim().replace(/[\s$]/g, '');
  if (!s) return null;
  const coma = s.lastIndexOf(',');
  const punto = s.lastIndexOf('.');
  if (coma > -1 && punto > -1) {
    // El último separador es el decimal; el otro es de miles.
    s = coma > punto ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (coma > -1) {
    s = s.replace(',', '.');
  }
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const centavos = Math.round(Number(s) * 100);
  return Number.isFinite(centavos) && centavos > 0 ? centavos : null;
}

/** 1250 → "12,50" para volver a mostrar en un campo de texto */
export function aTexto(centavos: number): string {
  const entero = Math.floor(centavos / 100);
  const resto = centavos % 100;
  return resto ? `${entero},${String(resto).padStart(2, '0')}` : String(entero);
}
