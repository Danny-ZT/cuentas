# Cuentas — instrucciones para Claude Code

App web instalable (PWA) para manejar el dinero personal desde un celular Android.
Dueño: Danny (Ecuador). Moneda: dólares (USD), formato `es-EC` ($1.234,56).
Se publica en https://danny-zt.github.io/cuentas/ con GitHub Pages.

## Idioma

- Todo lo que ve la persona usuaria va en **español** (textos, errores, avisos).
- El código, los nombres de funciones y los comentarios también van en español.
- Commits, ramas, issues y pull requests en español.

## Comandos

```bash
npm install        # instalar dependencias
npm run dev        # servidor local: http://localhost:5173/cuentas/
npm test           # pruebas (vitest)
npm run typecheck  # revisar tipos
npm run build      # compilar a dist/
```

Antes de dar un cambio por terminado: `npm run typecheck && npm test && npm run build`.

## Arquitectura

```
src/
  domain/   lógica pura: categorías, dinero, fechas, cálculos. Sin DOM ni almacenamiento.
  data/     almacen.ts: guarda en IndexedDB del teléfono. Única puerta a los datos.
  ui/       pantallas (vistas.ts), hoja de agregar/editar (hoja.ts), estado.ts, dom.ts
  styles/   app.css
public/     manifest, service worker (sw.js) e íconos
tests/      pruebas de domain/
```

Reglas:
- **El dinero se guarda en centavos enteros** (`centavos: 1250` = $12,50). Nunca usar decimales
  para sumar. Convertir solo al mostrar (`formatear`) o al leer lo que escribe la persona (`leerMonto`).
- `domain/` no importa nada de `ui/` ni de `data/`. Toda lógica de cálculo nueva va ahí y lleva pruebas.
- La UI solo habla con los datos a través de `ui/estado.ts` → `data/almacen.ts`.
- Todo texto escrito por la persona se inserta con `textContent` o pasando por `esc()`.
- Si cambias la forma de los datos guardados, sube `VERSION_BD` en `almacen.ts` y migra en
  `onupgradeneeded`: los datos del teléfono no se pueden perder.
- Al cambiar archivos que el service worker guarda en caché, sube `VERSION` en `public/sw.js`.
- Sin dependencias nuevas salvo que hagan un trabajo real; preguntar antes de agregar un framework.

## Diseño

Fondo mar profundo `#0a2540`, cielo `#8fd3ff` para ingresos, rosa `#ff5c8a` para gastos, letra
Hanken Grotesk. Pensado primero para pantallas de 360 px: botones de al menos 44 px, inputs de 16 px.

## Forma de trabajar (Git)

- `main` siempre funciona y está protegida: todo entra por pull request con el check `ci` en verde.
- Una rama por tarea, saliendo de `main` actualizada:
  - `feature/<nombre>` funcionalidad nueva · `fix/<nombre>` error · `chore/<nombre>` mantenimiento
- Commits con prefijo: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`
  (ej. `feat: agrega metas de ahorro`).
- El PR usa la plantilla, enlaza su issue con `Cierra #N` y se une con *squash*.

## Pendientes (backlog)

Prioridad alta:
1. **Respaldo**: exportar todos los datos a un archivo JSON e importarlo. Los datos viven solo en el
   teléfono; si se borra el navegador se pierden.
2. Generar y subir `package-lock.json`, y cambiar `npm install` por `npm ci` en los workflows.

Ideas de funcionalidades:
- Metas de ahorro con progreso.
- Pagos fijos y recordatorios (luz, internet, arriendo, tarjeta).
- Varias cuentas o bolsillos (efectivo, banco) y transferencias entre ellas.
- Categorías propias (crear, renombrar, elegir color).
- Gráfico de evolución mes a mes.
- Sincronización en la nube entre dispositivos (Supabase o Firebase) — más adelante.
