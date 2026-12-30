/* Mi Inglés de Reparto · lee y junta el progreso de las secciones para la portada, las medallas y Google Drive.
   Los nombres (jardin-palabras, oido-datos, curso-mi-voz) son los de Mi Voz: no cambiarlos o se perdería el progreso. */
(() => {
const U = window.MiVozUsers, C = window.CURSO, TX = window.TEXTOS;
const num = v => Number.isFinite(+v) ? +v : 0;
const LS = { get(k, d){ try { return JSON.parse(localStorage.getItem(U.key(k)) || 'null') ?? d; } catch(e){ return d; } }, set(k, v){ try { localStorage.setItem(U.key(k), JSON.stringify(v)); } catch(e){} } };
const dayOf = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), today = () => dayOf(new Date());

/* ---------- Almacenes ---------- */
const dbs = {};
const open = (base, st) => dbs[base] || (dbs[base] = new Promise(res => { try { const r = indexedDB.open(U.dbName(base), 1);
  r.onupgradeneeded = () => ['kv', st].forEach(s => r.result.createObjectStore(s)); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch(e){ res(null); } }));
const JD = () => open('jardin-palabras', 'fotos'), CD = () => open('curso-mi-voz', 'audio');
const tx = async (dbp, st, mode, f) => { const db = await dbp; if (!db) return null; return new Promise(res => { try { const q = f(db.transaction(st, mode).objectStore(st)); q.onsuccess = () => res(q.result ?? null); q.onerror = () => res(null); } catch(e){ res(null); } }); };
const toURL = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(b); });
const files = async (dbp, st) => { const o = {}; for (const k of await tx(dbp, st, 'readonly', s => s.getAllKeys()) || []){ const b = await tx(dbp, st, 'readonly', s => s.get(k)); if (b instanceof Blob) o[k] = await toURL(b); } return o; };

/* ---------- Todo lo que hay guardado ---------- */
const W = C.flatMap(d => d.palabras.map(p => ({ en: p[0], es: p[2], dia: d.dia }))), HAY = new Set(W.map(w => w.en));
const SRC = []; C.forEach(d => { SRC.push({ k: d.dia + (d.v ? 'v' + d.v : ''), n: 'Día ' + d.dia }); const t = TX.find(x => x.leccion === d.leccion); if (t && d.dia % 5 === 0) SRC.push({ k: 'L' + t.leccion, n: 'Texto ' + t.leccion }); });
const LINES = new Set(C.flatMap(d => d.dialogo.map((_, i) => d.dia + (d.v ? 'v' + d.v : '') + '-' + i)).concat(TX.flatMap(t => t.frases.map((_, i) => 'L' + t.leccion + '-' + i))));
const G0 = () => ({ pts: 0, racha: 0, dia: 0, rec: 0 }), S0 = () => ({ D: {}, F: {}, A: {}, T: { dia: 0, s: 0, racha: 0 } }), L0 = () => ({ m: {}, d: [] }), X0 = () => ({ h: {}, o: {}, r: {}, p: {} });
const D = { P: {}, MY: {}, G: G0(), S: S0(), best: {}, fechas: {}, nAudio: 0, L: L0(), X: X0(), T: {} };
async function load(){
  const j = await tx(JD(), 'kv', 'readonly', s => s.get('todo')) || {}; D.P = j.P || {}; D.MY = j.MY || {}; D.G = { ...G0(), ...j.G };
  D.S = { ...S0(), ...LS.get('oido-datos', {}) };
  D.best = await tx(CD(), 'kv', 'readonly', s => s.get('best')) || {}; D.fechas = await tx(CD(), 'kv', 'readonly', s => s.get('fechas')) || {}; D.nAudio = await tx(CD(), 'audio', 'readonly', s => s.count()) || 0;
  D.L = { ...L0(), ...LS.get('reparto-logros', {}) }; D.X = { ...X0(), ...LS.get('leccion-datos', {}) }; D.T = LS.get('tiempo-datos', {});
  return D;
}

/* ---------- Guardar y juntar (las mismas reglas que cada sección) ---------- */
const json = o => new Blob([JSON.stringify(o)], { type: 'application/json' });
const PAG = {
  jardin: { app: 'jardin-palabras', que: 'palabras', count: () => Object.keys(D.P).length + Object.keys(D.MY).length,
    async out(){ return { app: 'jardin-palabras', v: 1, P: D.P, MY: D.MY, G: D.G, fotos: await files(JD(), 'fotos') }; },
    async in(d, how){
      if (how === 'replace'){ D.P = {}; D.MY = {}; D.G = G0(); await tx(JD(), 'fotos', 'readwrite', s => s.clear()); }
      let n = 0; Object.entries(d.P || {}).forEach(([k, c]) => { if (HAY.has(k) && c && num(c.t) > ((D.P[k] || {}).t || 0)){ D.P[k] = { h: num(c.h), l: num(c.l), due: num(c.due), f: num(c.f), t: num(c.t) }; n++; } });
      for (const k of Object.keys(d.MY || {}).filter(k => HAY.has(k) && !D.MY[k])){ const m = d.MY[k] || {}, u = (d.fotos || {})[k], y = D.MY[k] = {}; if (m.as) y.as = String(m.as).slice(0, 240); if (m.sc) y.sc = String(m.sc).slice(0, 24);
        if (typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(u)){ const b = await (await fetch(u)).blob(); await tx(JD(), 'fotos', 'readwrite', s => s.put(b, k)); y.foto = 1; } }
      const g = d.G || {}, G = D.G; G.pts = Math.max(G.pts, num(g.pts)); G.rec = Math.max(G.rec, num(g.rec)); if (num(g.dia) > G.dia){ G.dia = num(g.dia); G.racha = num(g.racha); }
      await tx(JD(), 'kv', 'readwrite', s => s.put({ P: D.P, MY: D.MY, G }, 'todo')); return n; } },
  oido: { app: 'oido-mi-voz', que: 'diálogos', count: () => Object.keys(D.S.D).length + Object.keys(D.S.F).length,
    async out(){ return { app: 'oido-mi-voz', v: 1, ...D.S }; },
    async in(d, how){
      if (how === 'replace') D.S = S0(); const S = D.S; let n = 0;
      Object.entries(d.D || {}).forEach(([k, x]) => { const y = S.D[k] = S.D[k] || {}; for (let i = 0; i < 4; i++) if (num(x && x[i]) > (y[i] || 0)) y[i] = num(x[i]); n++; });
      Object.entries(d.F || {}).forEach(([k, x]) => { if (LINES.has(k) && !S.F[k] && x) S.F[k] = { due: num(x.due), l: num(x.l) }; });
      Object.entries(d.A || {}).forEach(([k, x]) => { if (/^en-[a-z]{2}$/.test(k) && Array.isArray(x) && num(x[1]) > ((S.A[k] || [])[1] || 0)) S.A[k] = [num(x[0]), num(x[1])]; });
      const t = d.T || {}; if (num(t.dia) > S.T.dia || (num(t.dia) === S.T.dia && num(t.s) > S.T.s)) S.T = { dia: num(t.dia), s: num(t.s), racha: num(t.racha) };
      LS.set('oido-datos', S); return n; } },
  curso: { app: 'curso-mi-voz', que: 'grabaciones', count: () => D.nAudio + Object.keys(D.best).length,
    async out(){ return { app: 'curso-mi-voz', v: 1, best: D.best, fechas: D.fechas, audio: await files(CD(), 'audio') }; },
    async in(d, how){
      if (how === 'replace'){ D.best = {}; D.fechas = {}; await tx(CD(), 'audio', 'readwrite', s => s.clear()); }
      Object.entries(d.best || {}).forEach(([k, v]) => { if (v && (!D.best[k] || v.s > D.best[k].s)) D.best[k] = { s: num(v.s), t: num(v.t) }; });
      const ya = new Set(await tx(CD(), 'audio', 'readonly', s => s.getAllKeys()) || []);
      const n = await Voces.juntar(d, ya, D.fechas, k => tx(CD(), 'audio', 'readonly', s => s.get(k)), (k, b) => tx(CD(), 'audio', 'readwrite', s => s.put(b, k)));
      await tx(CD(), 'kv', 'readwrite', s => s.put(D.fechas, 'fechas'));
      await tx(CD(), 'kv', 'readwrite', s => s.put(D.best, 'best')); D.nAudio = ya.size; return n; } },
  /* X.h[día] = cuándo se hizo la lección por última vez · X.o[día] = { t: cuándo, n: frases que salieron } en la segunda ola · X.r[día] = { t, di: lo que dijiste, bien: cómo lo diría un nativo } en el reto (el último) · X.p[programa] = cuándo se oyó en Radio Reparto */
  leccion: { app: 'leccion-reparto', que: 'lecciones', count: () => Object.keys(D.X.h).length + Object.keys(D.X.o).length,
    async out(){ return { app: 'leccion-reparto', v: 1, ...D.X }; },
    async in(d, how){
      if (how === 'replace') D.X = X0(); const X = D.X, vale = k => C.some(x => x.dia === +k); let n = 0;
      Object.entries(d.h || {}).forEach(([k, t]) => { if (vale(k) && num(t) > (X.h[k] || 0)){ X.h[k] = num(t); n++; } });
      Object.entries(d.o || {}).forEach(([k, v]) => { if (vale(k) && v && num(v.t) > ((X.o[k] || {}).t || 0)) X.o[k] = { t: num(v.t), n: num(v.n) }; });
      Object.entries(d.r || {}).forEach(([k, v]) => { if (vale(k) && v && num(v.t) > ((X.r[k] || {}).t || 0)) X.r[k] = { t: num(v.t), di: String(v.di || '').slice(0, 600), bien: String(v.bien || '').slice(0, 600) }; });
      Object.entries(d.p || {}).forEach(([k, t]) => { if (/^\d{1,3}$/.test(k) && num(t) > (X.p[k] || 0)) X.p[k] = num(t); });
      LS.set('leccion-datos', X); return n; } },
  tiempo: { app: 'tiempo-reparto', que: 'días de estudio', count: () => Object.keys(D.T).length,
    async out(){ return { app: 'tiempo-reparto', v: 1, T: D.T }; },
    async in(d){                       // cada aparato lleva su cuenta: se juntan y vale la más alta de cada uno
      let n = 0; Object.entries(d.T || {}).forEach(([a, ds]) => { if (!/^a[a-z0-9]{1,12}$/.test(a) || !ds) return; const m = D.T[a] = D.T[a] || {}; Object.entries(ds).forEach(([k, x]) => { if (!/^\d{5}$/.test(k) || !Array.isArray(x)) return; const y = m[k] || []; m[k] = [0, 1, 2, 3, 4].map(i => y[i] || 0).map((v, i) => Math.min(86400, Math.max(v, num(x[i])))); n++; }); });
      LS.set('tiempo-datos', D.T); return n; } },
  logros: { app: 'logros-reparto', que: 'medallas', count: () => Object.keys(D.L.m).length + D.L.d.length,
    async out(){ return { app: 'logros-reparto', v: 1, ...D.L }; },
    async in(d){                       // las medallas nunca se quitan: siempre se juntan
      let n = 0; Object.entries(d.m || {}).forEach(([k, v]) => { if (!D.L.m[k]) n++; D.L.m[k] = Math.min(num(v) || 1e9, D.L.m[k] || 1e9); });
      D.L.d = [...new Set(D.L.d.concat((d.d || []).map(num)))].filter(Boolean).sort((a, b) => a - b); LS.set('reparto-logros', D.L); return n; } }
};
const saveX = () => { LS.set('leccion-datos', D.X); U.changed('leccion'); };
const saveL = () => { LS.set('reparto-logros', D.L); U.changed('logros'); };
async function put(name, d, how){ const p = PAG[name]; if (!d || d.app !== p.app) throw new Error('bad'); const n = await p.in(d, how); U.changed(name); return n; }
const drive = done => Object.entries(PAG).map(([name, p]) => ({ name, ext: 'json', mime: 'application/json', what: 'tu progreso, tus grabaciones y tus medallas', count: p.count,
  build: async () => { await load(); return json(await p.out()); },
  apply: async (blob, how) => { let d; try { d = JSON.parse(await blob.text()); } catch(e){ throw MiVozDrive.bad(); } if (!d || d.app !== p.app) throw MiVozDrive.bad(); await load(); return (await put(name, d, how)) + ' ' + p.que; },
  done: name === 'logros' ? done : null }));
/* Tus frases grabadas en un ZIP, por días. Si repetiste una, van la primera y la última. */
async function misFrases(){
  await load(); const L = [], lim = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]+/g, '').trim().slice(0, 50), dd = n => String(n).padStart(2, '0'), ks = new Set(await tx(CD(), 'audio', 'readonly', s => s.getAllKeys()) || []);
  C.forEach(d => { const c = 'Dia ' + dd(d.dia) + '/'; d.dialogo.forEach((l, i) => L.push([d.dia + (d.v ? '-d' + d.v + '-' : '-d-') + i, c + 'Dialogo ' + dd(i + 1) + ' ' + lim(l[0]) + ' - ' + lim(l[1])])); d.palabras.forEach((p, i) => L.push([d.dia + '-p-' + i, c + 'Palabra ' + dd(i + 1) + ' ' + lim(p[0]) + ' - ' + lim(p[3])])); });
  TX.forEach(t => t.frases.forEach((f, i) => L.push(['L' + t.leccion + '-t-' + i, 'Textos/Semana ' + dd(t.leccion) + ' ' + dd(i + 1) + ' - ' + lim(f[0])])));
  const out = []; let n = 0; for (const [k, nom] of L) if (ks.has(k)){ n++; const b = await tx(CD(), 'audio', 'readonly', s => s.get(k)), a = ks.has('1:' + k) && await tx(CD(), 'audio', 'readonly', s => s.get('1:' + k)); if (a) out.push({ n: nom + ' (primera).wav', b: a }); if (b) out.push({ n: nom + (a ? ' (ultima)' : '') + '.wav', b }); }
  return { n, zip: out.length ? await Voces.zip(out) : null };
}
async function backup(){ await load(); const o = { app: 'mi-ingles-reparto', v: 1 }; for (const k in PAG) o[k] = await PAG[k].out(); return json(o); }
/* Vale la copia completa de aquí y también las copias sueltas que hacía cada sección (también las de Mi Voz) */
async function restore(d){
  await load(); if (d && d.app === 'mi-ingles-reparto'){ for (const k in PAG) if (d[k]) await put(k, d[k], 'merge'); return 'todo'; }
  const k = Object.keys(PAG).find(k => d && d.app === PAG[k].app); if (!k) throw new Error('bad'); await put(k, d, 'merge'); return k;
}
/* Qué lección toca: la siguiente a la última hecha; si aún no has hecho ninguna, el último día que tienes plantado en el Jardín */
function leccionHoy(){ const h = D.X.h, u = Math.max(0, ...Object.keys(h).map(Number)); if (u) return (C.find(x => x.dia > u && !h[x.dia]) || C.find(x => !h[x.dia]) || C[C.length - 1]).dia;
  const w = W.find(w => !((D.P[w.en] || {}).h >= 4)); return w ? Math.max(1, w.dia - 1) : 1; }
/* Segunda ola: al llegar a la lección 50 vuelve la 1, con la 51 la 2… Devuelve el primer día pendiente, o 0. Con el curso acabado se abren todas. */
const OLA = 50;
function olaHoy(){ const u = Math.max(0, ...Object.keys(D.X.h).map(Number)), fin = C[C.length - 1].dia, tope = u >= fin ? fin : u - OLA + 1; for (let k = 1; k <= tope; k++) if (!D.X.o[k]) return k; return 0; }
/* Tiempo de estudio sumando todos los aparatos: { dias: { día: segundos }, sec: [jardín, lección, oído, voz, radio], total } */
function tiempo(){ const r = { dias: {}, sec: [0, 0, 0, 0, 0], total: 0 }; Object.values(D.T).forEach(m => Object.entries(m).forEach(([k, x]) => x.forEach((s, i) => { r.dias[k] = (r.dias[k] || 0) + s; r.sec[i] += s; r.total += s; }))); return r; }
window.Datos = { misFrases, tiempo, leccionHoy, olaHoy, OLA, saveX, D, W, SRC, C, load, saveL, drive, backup, restore, today, dayOf, get: LS.get };
})();
