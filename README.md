# Cuentas

App para manejar mi dinero desde el celular: gastos, ingresos y presupuestos.

**Abrir la app:** https://danny-zt.github.io/cuentas/

## Qué hace

- Muestra cuánto te queda en el mes, cuánto entró y cuánto salió.
- Anota gastos e ingresos con categoría, fecha y nota.
- Lista los movimientos por día, con búsqueda y filtros.
- Presupuesto mensual por categoría con aviso cuando te pasas.
- Funciona sin internet y se instala como app en Android.
- Tus datos se guardan solo en tu teléfono.

## Instalarla en Android

1. Abre https://danny-zt.github.io/cuentas/ en Chrome.
2. Toca el menú ⋮ → **Agregar a la pantalla principal** (o **Instalar app**).

## Desarrollo

Requiere Node.js 22 o superior.

```bash
npm install
npm run dev     # abre http://localhost:5173/cuentas/
npm test
npm run build
```

Cada cambio entra por una rama y un pull request. Al unirlo a `main`, la app se publica sola.
Las convenciones del proyecto están en [CLAUDE.md](CLAUDE.md).

## Licencia

[MIT](LICENSE)
