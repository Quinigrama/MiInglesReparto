/* Mi Inglés de Reparto · portada, medallas y ajustes */
(() => {
const { D, W, SRC, C, load, saveL, today, dayOf } = window.Datos, U = window.MiVozUsers;
const $ = id => document.getElementById(id), fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pl = (n, a, b) => fmt(n) + ' ' + (n === 1 ? a : b);

/* ---------- Pantallas (el botón «atrás» del móvil también funciona) ---------- */
const PANT = ['inicio', 'logros', 'ajustes', 'ayuda'];
function ver(){ const h = location.hash.slice(1), v = PANT.includes(h) ? h : 'inicio'; PANT.forEach(p => $(p).hidden = p !== v); scrollTo(0, 0); }
addEventListener('hashchange', ver); ver();

/* ---------- Cuentas ---------- */
function calc(){
  const t = today(), P = D.P, S = D.S, L = D.L, x = {};
  const planted = w => (P[w.en] || {}).h >= 4;
  x.plant = W.filter(planted).length; x.dry = W.filter(w => planted(w) && P[w.en].due <= t).length; x.trees = W.filter(w => planted(w) && P[w.en].l >= 4).length;
  const nw = W.find(w => !planted(w)); x.nextDay = nw ? nw.dia : 0; x.carrera = D.G.rec || 0;
  const best = k => { const d = S.D[k] || {}; let b = -1; for (let i = 0; i < 4; i++) if ((d[i] || 0) >= 80) b = i; return b; }, lv = D.oLv;
  x.oido = SRC.filter(s => best(s.k) >= 0).length; x.rapida = SRC.filter(s => best(s.k) >= 2).length;
  let i = -1; SRC.forEach((s, j) => { if (best(s.k) >= lv) i = j; }); x.oNext = SRC.slice(i + 1).concat(SRC).find(s => best(s.k) < lv);
  x.acentos = Object.values(S.A).filter(a => a[1] >= 8 && a[0] / a[1] >= .8).length; x.min = S.T.dia === t ? Math.floor(S.T.s / 60) : 0;
  const ok = k => D.best[k] && D.best[k].s >= .8, dl = d => d.dialogo.map((_, i) => d.dia + (d.v ? '-d' + d.v + '-' : '-d-') + i);
  x.frases = Object.keys(D.best).filter(ok).length; const hechos = C.filter(d => dl(d).every(ok)); x.dialogos = hechos.length; x.cNext = C.find(d => !hechos.includes(d));
  const days = Object.values(D.best).map(b => b.t ? dayOf(new Date(b.t)) : 0), h = D.hoyC || {}; x.hoyFrases = Math.max(h.dia === t ? h.n : 0, days.filter(d => d === t).length);
  /* Días de práctica: se juntan los de las tres secciones */
  const set = new Set(L.d), add = (dia, r) => { for (let i = 0; i < Math.max(1, r); i++) if (dia > 0) set.add(dia - i); };
  add(D.G.dia, D.G.racha); add(S.T.dia, S.T.racha); Object.values(D.X.h).concat(Object.values(D.X.p)).forEach(d => add(d, 1)); Object.values(D.X.o).concat(Object.values(D.X.r)).forEach(o => add(o.t, 1)); days.forEach(d => add(d, 1)); if (h.dia) add(h.dia, 1);
  x.dias = [...set].filter(d => d > 0).sort((a, b) => a - b); x.racha = 0; for (let d = set.has(t) ? t : t - 1; set.has(d); d--) x.racha++;
  x.maxRacha = 0; let r = 0; x.dias.forEach((d, i) => { r = d - x.dias[i - 1] === 1 ? r + 1 : 1; x.maxRacha = Math.max(x.maxRacha, r); });
  x.h1 = D.G.dia === t && !x.dry; x.h2 = x.min >= 10; x.h3 = x.hoyFrases >= 5; x.h4 = Object.values(D.X.h).includes(t) || Object.values(D.X.o).some(o => o.t === t); x.lecc = Object.keys(D.X.h).length; x.olas = Object.keys(D.X.o).length; x.retos = Object.keys(D.X.r).length; x.progs = Object.keys(D.X.p).length; x.ruta = x.h1 && x.h2 && x.h3 && x.h4 ? 1 : 0;
  return x;
}
const RANGOS = [[0, 'En prácticas'], [50, 'Repartidor novato'], [150, 'Repartidor de barrio'], [300, 'Conductor de furgoneta'], [450, 'Jefe de ruta'], [600, 'Repartidor internacional']];

/* ---------- Medallas: [clave, dibujo, nombre, cómo se gana, valor, meta] ---------- */
const TODAS = W.length, MED = [
  ['🌱 El Jardín', [['p10', '🌱', 'Primeros brotes', 'Planta 10 palabras.', 'plant', 10], ['p50', '📦', 'Primera saca', 'Planta 50 palabras.', 'plant', 50], ['p150', '🚚', 'Furgoneta llena', 'Planta 150 palabras.', 'plant', 150], ['p300', '🏢', 'Almacén propio', 'Planta 300 palabras.', 'plant', 300], ['p650', '👑', 'Jardín completo', 'Planta 650 palabras.', 'plant', 650], ['t25', '🌳', 'Bosque', 'Ten 25 palabras hechas árbol: son las que ya te sabes.', 'trees', 25], ['c100', '⚡', 'Entrega exprés', 'Haz 100 puntos en la carrera de 60 segundos.', 'carrera', 100]]],
  ['📖 La lección', [['l1', '📖', 'Primera página', 'Termina tu primera lección.', 'lecc', 1], ['l10', '📚', 'Buen lector', 'Termina 10 lecciones.', 'lecc', 10], ['l30', '🎒', 'Medio curso', 'Termina 30 lecciones.', 'lecc', 30], ['w1', '🌊', 'Primera ola', 'Di un diálogo antiguo en inglés, en la segunda ola.', 'olas', 1], ['w15', '🏄', 'Surfista', 'Haz 15 diálogos de la segunda ola.', 'olas', 15], ['q1', '✨', 'Con mis palabras', 'Haz tu primer reto con la IA.', 'retos', 1], ['q20', '💬', 'Buena conversación', 'Haz 20 retos distintos con la IA.', 'retos', 20]]],
  ['🎧 El oído', [['o1', '👂', 'Oído abierto', 'Supera tu primer diálogo sin texto.', 'oido', 1], ['o10', '📻', 'Buena antena', 'Supera 10 diálogos o textos.', 'oido', 10], ['o30', '🦇', 'Oído de murciélago', 'Supera 30 diálogos o textos.', 'oido', 30], ['r5', '🏃', 'A toda prisa', 'Supera 5 diálogos en velocidad rápida.', 'rapida', 5], ['a3', '🌍', 'Vuelta al mundo', 'Acierta un 80 % o más en 3 acentos distintos (con 8 frases en cada uno).', 'acentos', 3], ['ra1', '🎵', 'En antena', 'Escucha entero tu primer programa de Radio Reparto.', 'progs', 1]]],
  ['🎙️ Tu voz', [['f10', '🎙️', 'Probando, probando', 'Di bien 10 frases (80 % o más).', 'frases', 10], ['f100', '🗣️', 'Se te entiende', 'Di bien 100 frases.', 'frases', 100], ['f500', '🎤', 'Voz de estrella', 'Di bien 500 frases.', 'frases', 500], ['d1', '🎬', 'Primer papel', 'Di bien un diálogo entero.', 'dialogos', 1], ['d10', '🏆', 'Actor principal', 'Di bien 10 diálogos enteros.', 'dialogos', 10]]],
  ['🔥 La constancia', [['s3', '🔥', 'Tres seguidos', 'Practica 3 días seguidos.', 'maxRacha', 3], ['s7', '📅', 'Semana entera', 'Practica 7 días seguidos.', 'maxRacha', 7], ['s30', '💎', 'Mes redondo', 'Practica 30 días seguidos.', 'maxRacha', 30], ['ruta', '🗺️', 'Ruta completa', 'Haz las cuatro paradas en un mismo día.', 'ruta', 1]]]
], LISTA = MED.flatMap(g => g[1]);

/* ---------- Ventana y aviso ---------- */
let foco = null;
function ventana(html){ foco = document.activeElement; $('ventana').innerHTML = html + '<button class="grande" id="vx">Vale</button>'; $('velo').hidden = false; $('vx').onclick = cerrar; $('vx').focus(); }
function cerrar(){ $('velo').hidden = true; if (foco && foco.focus) foco.focus(); }
$('velo').onclick = e => { if (e.target === $('velo')) cerrar(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('velo').hidden) cerrar(); });
let av = 0; function aviso(t){ $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(av); av = setTimeout(() => $('aviso').hidden = true, 2600); }

/* ---------- Pintar ---------- */
let x = null;
function paso(id, hecho, sub, tag){ $(id).querySelector('small').textContent = hecho ? '✅ Hecho hoy · ' + sub : sub + (tag ? ' · ' + tag : ''); }
async function pinta(){
  await load(); D.oLv = Math.min(3, Math.max(0, +(window.Datos.get('oido-prefs', {}).lv ?? 1))); D.hoyC = window.Datos.get('curso-hoy', {}); x = calc();
  const L = D.L, nuevas = LISTA.filter(m => !L.m[m[0]] && x[m[4]] >= m[5]);
  if (nuevas.length || x.dias.length !== L.d.length){ nuevas.forEach(m => L.m[m[0]] = today()); L.d = x.dias; saveL(); }
  const i = RANGOS.reduce((a, r, j) => x.plant >= r[0] ? j : a, 0), sig = RANGOS[i + 1];
  $('rNom').textContent = RANGOS[i][1]; $('rSig').textContent = sig ? 'Faltan ' + fmt(sig[0] - x.plant) + ' para «' + sig[1] + '»' : '¡Has llegado a lo más alto!';
  $('rBar').style.width = (sig ? 100 * (x.plant - RANGOS[i][0]) / (sig[0] - RANGOS[i][0]) : 100) + '%';
  $('cR').textContent = fmt(x.racha); $('cRt').textContent = x.racha === 1 ? 'día' : 'días'; $('cP').textContent = fmt(x.plant); $('cPt').textContent = 'de ' + fmt(TODAS); const nm = LISTA.filter(m => L.m[m[0]]).length; $('cM').textContent = nm; $('cMt').textContent = 'de ' + LISTA.length;
  const s1 = x.dry ? 'Regar ' + pl(x.dry, 'palabra', 'palabras') : x.nextDay ? 'Plantar palabras del día ' + x.nextDay : 'Todo plantado', s2 = x.oNext ? 'Siguiente: ' + x.oNext.n : 'Todo superado', s3 = x.cNext ? 'Siguiente: Día ' + x.cNext.dia : 'Todo dicho';
  paso('p1', x.h1, s1); paso('p2', x.h2, s2, x.min + '/10 min'); paso('p3', x.h3, s3, Math.min(x.hoyFrases, 5) + '/5 frases');
  { const n = window.Datos.leccionHoy(), l = C.find(c => c.dia === n), ola = window.Datos.olaHoy(); paso('p4', x.h4, D.X.h[n] && ola ? '🌊 Segunda ola: día ' + ola : 'Día ' + n + ' · ' + l.titulo); }
  { const r = window.RADIO.find(p => !D.X.p[p.n]) || window.RADIO[window.RADIO.length - 1]; $('p5').querySelector('small').textContent = (D.X.p[r.n] ? 'Escuchado ✓ · ' : '') + 'Programa ' + r.n + ' · días ' + r.dias.join(' a '); }
  $('p3').href = 'curso.html' + (x.cNext ? '?dia=' + x.cNext.dia : '');
  const g = !x.h1 ? ['▶ ' + (D.G.dia || x.plant ? 'Seguir la ruta' : 'Empezar la ruta'), $('p1').href] : !x.h4 ? ['▶ Siguiente parada: la lección', $('p4').href] : !x.h2 ? ['▶ Siguiente parada: el oído', $('p2').href] : !x.h3 ? ['▶ Última parada: tu voz', $('p3').href] : ['🎉 ¡Ruta de hoy completa!', '#logros'];
  $('ir').textContent = g[0]; $('ir').href = g[1];
  tiempo();
  $('mTot').textContent = nm + ' de ' + LISTA.length;
  $('mCaja').innerHTML = MED.map(([tit, l]) => '<div class="grupo"><h3><span>' + tit + '</span><span>' + l.filter(m => L.m[m[0]]).length + '/' + l.length + '</span></h3><div class="medallas">' + l.map(m => { const si = L.m[m[0]], v = Math.min(x[m[4]], m[5]);
    return '<button class="med' + (si ? ' si' : '') + '" data-m="' + m[0] + '"><i aria-hidden="true">' + m[1] + '</i><span>' + m[2] + '</span>' + (si ? '<small>Conseguida</small>' : '<div class="barra-p"><i style="all:unset;display:block;height:100%;background:#7bd389;width:' + 100 * v / m[5] + '%"></i></div><small>' + fmt(v) + ' de ' + fmt(m[5]) + '</small>') + '</button>'; }).join('') + '</div></div>').join('');
  copia();
  if (nuevas.length) ventana('<div style="font-size:' + (nuevas.length > 1 ? 40 : 56) + 'px;line-height:1.1" aria-hidden="true">' + nuevas.slice(0, 5).map(m => m[1]).join(' ') + '</div><h2>' + (nuevas.length === 1 ? '¡Medalla nueva!' : '¡' + nuevas.length + ' medallas nuevas!') + '</h2><p>' + nuevas.map(m => '<b>' + m[2] + '</b>').join(' · ') + '</p>');
}
/* ---------- Tu tiempo ---------- */
const dura = s => { const m = Math.round(s / 60), h = Math.floor(m / 60); return h ? fmt(h) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') : s && !m ? '< 1 min' : m + ' min'; };
const fecha = (d, o) => new Date(d * 864e5).toLocaleDateString('es-ES', { timeZone: 'UTC', ...o });
function tiempo(){
  const T = window.Datos.tiempo(), t = today(), ks = Object.keys(T.dias).map(Number), sem = [6, 5, 4, 3, 2, 1, 0].map(i => [t - i, T.dias[t - i] || 0]), top = Math.max(600, ...sem.map(s => s[1])), n = x.dias.length, ini = Math.min(...ks), prev = ks.length && n && x.dias[0] < ini;
  $('tCaja').innerHTML = '<h3><span>⏱️ Tu tiempo</span></h3><div class="cuenta"><div><b>' + dura(T.total) + '</b>de estudio</div><div><b>' + fmt(n) + '</b>' + (n === 1 ? 'día' : 'días') + ' de práctica</div></div>' +
    '<div class="semana" role="img" aria-label="Últimos 7 días: ' + sem.map(s => fecha(s[0], { weekday: 'long' }) + ' ' + dura(s[1])).join(', ') + '">' + sem.map(s => '<div><small>' + (s[1] ? Math.max(1, Math.round(s[1] / 60)) : '') + '</small><i style="height:' + (s[1] ? Math.max(4, 64 * s[1] / top) : 2) + 'px"' + (s[0] === t ? ' class="hoy"' : '') + '></i>' + fecha(s[0], { weekday: 'narrow' }) + '</div>').join('') + '</div><p class="nota" style="text-align:center">Minutos de los últimos 7 días</p>' +
    (T.total ? '<details><summary>Por secciones</summary>' + ['🌱 Jardín', '📖 Lección', '🎧 Oído', '🎙️ Tu voz', '📻 Radio'].map((s, i) => '<div class="secc"><span>' + s + '</span><b>' + dura(T.sec[i]) + '</b></div>').join('') + (ks.length > 1 ? '<div class="secc"><span>Media por día estudiado</span><b>' + dura(T.total / ks.length) + '</b></div>' : '') + '</details>' : '') +
    (n ? '<p class="nota">Practicas desde el ' + fecha(x.dias[0], { day: 'numeric', month: 'long', year: 'numeric' }) + '.' + (prev ? ' Las horas se cuentan desde el ' + fecha(ini, { day: 'numeric', month: 'long' }) + '.' : '') + '</p>' : '');
}
$('mCaja').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = LISTA.find(m => m[0] === b.dataset.m), d = D.L.m[m[0]];
  ventana('<div style="font-size:52px;line-height:1.1" aria-hidden="true">' + m[1] + '</div><h2>' + m[2] + '</h2><p>' + m[3] + '</p><p class="nota">' + (d ? 'Conseguida el ' + new Date(d * 864e5).toLocaleDateString('es-ES', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }) : 'Llevas ' + fmt(Math.min(x[m[4]], m[5])) + ' de ' + fmt(m[5])) + '</p>'); };

/* ---------- El abanico: toca una ficha y la oyes ---------- */
let voz = []; const voces = () => { try { voz = speechSynthesis.getVoices(); } catch(e){} }; if ('speechSynthesis' in window){ voces(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', voces); }
document.querySelectorAll('.ficha').forEach(b => b.onclick = () => {
  aviso(b.dataset.en + ' = ' + b.dataset.es); b.classList.add('habla'); setTimeout(() => b.classList.remove('habla'), 700);
  if (!('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(b.dataset.en); u.lang = 'en-GB'; u.rate = .9; const v = voz.find(v => /^en[-_]GB/i.test(v.lang)) || voz.find(v => /^en/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch(e){}
});

/* ---------- Aviso de copia: solo aquí, y nunca si Drive lo tiene todo ---------- */
function copia(){
  const g = k => { try { return +localStorage.getItem(U.key(k)) || 0; } catch(e){ return 0; } }, ahora = Date.now(), dia = 864e5;
  const falta = ['jardin', 'oido', 'curso', 'leccion'].some(p => { const u = g('mvbk-last-' + p), c = g('mvbk-chg-' + p); return c > u && (!u || ahora - u > 7 * dia); });
  $('copia').hidden = !falta || x.plant < 10 || g('mvbk-snooze-todo') > ahora; if ($('copia').hidden) return;
  $('copia').innerHTML = '<span>💾 Hay progreso sin copia. Si se borran los datos del navegador, lo perderías.</span><div class="dos"><button class="secund" id="cSi">Guardarlo</button><button class="secund" id="cNo">Mañana</button></div>';
  $('cSi').onclick = () => location.hash = 'ajustes'; $('cNo').onclick = () => { try { localStorage.setItem(U.key('mvbk-snooze-todo'), ahora + dia); } catch(e){} copia(); };
}

/* ---------- Ajustes ---------- */
IA.mount($('iaBox'));
U.mount($('userBox')); $('yo').textContent = U.user().name;
const st = (m, k) => { $('bkSt').textContent = m; $('bkSt').className = 'status ' + (k || ''); };
$('bkDown').onclick = async () => { st('Preparando la copia…'); const a = document.createElement('a'); a.href = URL.createObjectURL(await window.Datos.backup()); const d = new Date(); a.download = 'mi-ingles-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, 0) + '-' + String(d.getDate()).padStart(2, 0) + '.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); ['jardin', 'oido', 'curso', 'leccion', 'tiempo', 'logros'].forEach(U.backedUp); copia(); st('Copia guardada con todas las secciones y tus medallas.', 'ok'); };
$('bkFr').onclick = async () => { st('Preparando tus frases…'); try { const { n, zip } = await window.Datos.misFrases(); if (!n) return st('Todavía no has grabado ninguna frase en «Tu voz y la máquina».'); const a = document.createElement('a'); a.href = URL.createObjectURL(zip); a.download = 'mis-frases-ingles.zip'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); st(n === 1 ? 'ZIP listo con 1 frase.' : 'ZIP listo con ' + fmt(n) + ' frases.', 'ok'); } catch(e){ st('No he podido preparar el ZIP. Prueba otra vez.', 'err'); } };
$('bkBtn').onclick = () => $('bkIn').click();
$('bkIn').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; st('Leyendo la copia…'); try { await window.Datos.restore(JSON.parse(await f.text())); st('Copia importada. No se ha borrado nada de lo que ya tenías.', 'ok'); pinta(); } catch(err){ st('Ese archivo no es una copia de esta app.', 'err'); } };

/* ---------- Instalar ---------- */
const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); let listo = null;
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) $('bInst').hidden = true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); listo = e; }); addEventListener('appinstalled', () => { $('bInst').hidden = true; aviso('¡Instalada! Búscala como «Mi Inglés»'); });
$('bInst').onclick = async () => { if (listo){ const e = listo; listo = null; e.prompt(); return; }
  ventana('<h2>📲 Instalar la app</h2><p>' + (ios ? 'Abre esta página en <b>Safari</b>, pulsa <b>Compartir</b> y elige <b>«Añadir a pantalla de inicio»</b>.' : /Android/i.test(navigator.userAgent) ? 'Abre el menú <b>⋮</b> de Chrome y elige <b>«Añadir a pantalla de inicio»</b> o <b>«Instalar aplicación»</b>.' : 'En el ordenador, usa <b>Chrome</b> o <b>Edge</b>, en una ventana normal (no de incógnito). Pulsa el icono de instalar que sale a la derecha de la barra de direcciones, o búscalo en el menú: en Chrome, <b>⋮ → Enviar, guardar y compartir</b>; en Edge, <b>⋯ → Aplicaciones</b>.') + '</p>'); };

pinta().then(() => MiVozDrive.mount(window.Datos.drive(pinta), $('driveBox'), $('driveChip')));
})();
