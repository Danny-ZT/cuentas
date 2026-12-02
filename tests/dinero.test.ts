import { describe, expect, it } from 'vitest';
import { aTexto, formatear, leerMonto } from '../src/domain/dinero';

describe('leerMonto', () => {
  it.each([
    ['12', 1200],
    ['12,5', 1250],
    ['12.50', 1250],
    ['1.234,56', 123456],
    ['1,234.56', 123456],
    ['$ 20', 2000],
    ['0,10', 10],
    ['0.1', 10],
  ])('"%s" → %i centavos', (texto, esperado) => {
    expect(leerMonto(texto)).toBe(esperado);
  });

  it.each(['', '0', '-5', 'abc', '12,3,4', '$'])('rechaza "%s"', (texto) => {
    expect(leerMonto(texto)).toBeNull();
  });

  it('evita errores de redondeo con decimales', () => {
    expect(leerMonto('0,29')).toBe(29);
    expect(leerMonto('1,15')).toBe(115);
  });
});

describe('aTexto', () => {
  it('muestra los centavos con coma', () => {
    expect(aTexto(1250)).toBe('12,50');
    expect(aTexto(1205)).toBe('12,05');
    expect(aTexto(1200)).toBe('12');
  });
});

describe('formatear', () => {
  it('pone el signo antes del dólar', () => {
    expect(formatear(-40006)).toMatch(/^-\$\s?400,06$/);
    expect(formatear(125)).toMatch(/^\$\s?1,25$/);
  });
});
