/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

// La app se publica en https://danny-zt.github.io/cuentas/
// por eso todas las rutas cuelgan de /cuentas/.
export default defineConfig({
  base: '/cuentas/',
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
