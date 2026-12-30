/* Mi Inglés de Reparto · cuenta el tiempo de estudio en silencio. Se ve en Logros.
   Suma solo con la página a la vista y si en el último minuto has tocado algo o está sonando una voz.
   tiempo-datos = { aparato: { día: [jardín, lección, oído, voz, radio] } } en segundos. Va por aparato para que, al juntar el móvil
   y el ordenador en Drive, no se pierda ni se cuente dos veces. */
(() => {
const U = window.MiVozUsers, K = U.key('tiempo-datos'), i = ['jardin', 'leccion', 'oido', 'curso', 'radio'].findIndex(p => location.pathname.includes(p)); if (i < 0) return;
let yo; try { yo = localStorage.getItem('mi-ingles-aparato'); if (!yo) localStorage.setItem('mi-ingles-aparato', yo = 'a' + Math.random().toString(36).slice(2, 10)); } catch(e){ return; }
let toque = Date.now(), antes = Date.now(), suma = 0;
['pointerdown', 'keydown', 'scroll', 'input'].forEach(e => addEventListener(e, () => { toque = Date.now(); }, { passive: true, capture: true }));
const suena = () => { try { return speechSynthesis.speaking; } catch(e){ return false; } };
function guarda(){
  const s = Math.round(suma); if (s < 1) return; suma -= s;
  try { const T = JSON.parse(localStorage.getItem(K) || '{}'), h = new Date(), d = Math.floor(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) / 864e5), m = T[yo] = T[yo] || {}, x = m[d] = m[d] || [0, 0, 0, 0]; x[i] = (x[i] || 0) + s; localStorage.setItem(K, JSON.stringify(T)); U.changed('tiempo'); } catch(e){}
}
/* Con la radio en MP3 también cuenta con la pantalla apagada; ahí el reloj del navegador va más lento */
function late(){ const a = Date.now(), p = (a - antes) / 1000, r = window.RADIO_SUENA && RADIO_SUENA(); antes = a; if (r || suena()) toque = a; if ((r || !document.hidden) && a - toque < 60000 && p > 0) suma += Math.min(p, r ? 75 : 10); if (suma >= 15) guarda(); }
setInterval(late, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden){ const a = Date.now(); if (a - toque < 60000) suma += Math.min(Math.max(0, (a - antes) / 1000), 10); antes = a; guarda(); } else antes = toque = Date.now(); });
addEventListener('pagehide', guarda);
})();
