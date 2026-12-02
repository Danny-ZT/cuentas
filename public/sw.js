// Service worker: permite abrir la app sin internet.
// Estrategia: primero la red (para recibir actualizaciones) y, si no hay
// conexión, la copia guardada. Cambia VERSION para forzar una limpieza.
const VERSION = 'cuentas-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((c) => c !== VERSION).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const propio = url.origin === self.location.origin;
  const fuentes = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!propio && !fuentes) return;

  event.respondWith(
    fetch(request)
      .then((respuesta) => {
        if (respuesta.ok || respuesta.type === 'opaque') {
          const copia = respuesta.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copia));
        }
        return respuesta;
      })
      .catch(() =>
        caches
          .match(request)
          .then((r) => r ?? (request.mode === 'navigate' ? caches.match(self.registration.scope) : undefined))
          .then((r) => r ?? Response.error()),
      ),
  );
});
