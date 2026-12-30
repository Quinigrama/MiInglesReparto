/* Mi Inglés de Reparto: guarda la app para abrirla rápido y sin conexión. Primero internet (última versión); sin conexión, la copia.
   Solo borra SUS cachés viejas («mi-ingles-…»): en quinigrama.github.io hay más apps y comparten almacén. */
const PRE = 'mi-ingles-', CACHE = PRE + 'v7';
const SHELL = ['./', 'index.html', 'jardin.html', 'leccion.html', 'oido.html', 'curso.html', 'estilo.css', 'tema.css', 'curso-datos.js', 'curso-mems.js', 'curso-retos.js', 'ia.js', 'users.js', 'voces.js', 'drive.js', 'datos.js', 'portada.js', 'leccion.js', 'radio.html', 'radio.js', 'radio-datos.js', 'vendor/lame.js', 'tiempo.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-32.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })
    .catch(() => c.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? c.match('index.html') : Response.error())))));
});
