/* Mi Inglés de Reparto · común a todas las páginas: guarda la app para usarla sin internet y evita ver datos viejos al volver atrás. */
if ('serviceWorker' in navigator && (location.hostname.endsWith('github.io') || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
