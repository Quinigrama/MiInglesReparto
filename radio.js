/* Mi Inglés de Reparto · Radio Reparto.
   Dos formas de oír cada programa: con las voces del aparato (gratis, sin internet) o con voces naturales, que la app crea
   una vez con la clave de Gemini del usuario y guarda como MP3 en este navegador («radio-reparto»; no va a Drive porque pesa). */
(() => {
const { D, C, load, today, saveX } = window.Datos, U = window.MiVozUsers, $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NOM = { M: 'Marta', B: 'Bob', L: 'Leo' }, VOZ = { M: 'Sulafat', B: 'Puck', L: 'Achird' }, PAUSA = 4500;
const ESTILO = { M: 'warm, lively Spanish radio teacher from Madrid; native Castilian Spanish accent; says the English words with a clear British accent, slowly', B: 'cheerful funny robot; clear British English, a little slow for beginners; Spanish with a slight English accent', L: 'friendly young delivery driver; clear British English, a little slow for beginners' };
let P = window.RADIO[window.RADIO.length - 1], bl = 0, ses = 0, suena = false, marcas = null;

/* Un bloque como lista de turnos: { q: quién, t: texto con *inglés*, esp: hay que dejar pausa después } */
const turnos = b => b.l.map(([q, t]) => ({ q, t })).concat(b.ronda ? b.ronda.slice(1).flatMap(([es, en]) => [{ q: b.ronda[0][0], t: es, esp: true }, { q: b.ronda[0][1], t: '*' + en + '*' }]) : []);

/* ---------- Voces del aparato ---------- */
let voz = []; const voces = () => { try { voz = speechSynthesis.getVoices(); } catch(e){} }; if ('speechSynthesis' in window){ voces(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', voces); }
const calla = () => { try { speechSynthesis.cancel(); } catch(e){} };
function di(t, lang, q){
  return new Promise(res => { let fin = false; const t0 = Date.now(), f = async () => { if (fin) return; fin = true; if (Date.now() - t0 < 200) await wait(250); res(); };
    if (!('speechSynthesis' in window) || !/[a-záéíóúñ0-9]/i.test(t)) return f(); const u = new SpeechSynthesisUtterance(t), l = lang === 'es' ? voz.filter(v => /^es[-_]ES/i.test(v.lang)).concat(voz.filter(v => /^es/i.test(v.lang))) : voz.filter(v => /^en[-_]GB/i.test(v.lang)).concat(voz.filter(v => /^en/i.test(v.lang)));
    if (l.length) u.voice = l[lang === 'en' && q === 'L' && l.length > 1 ? 1 : 0]; u.lang = u.voice ? u.voice.lang : lang === 'es' ? 'es-ES' : 'en-GB'; u.rate = lang === 'es' ? 1 : .88; u.pitch = { M: 1.08, B: .65, L: 1 }[q]; u.onend = u.onerror = f; setTimeout(f, 4000 + t.length * 160); speechSynthesis.speak(u); });
}
let luz = null; const despierta = async si => { try { if (si && navigator.wakeLock) luz = await navigator.wakeLock.request('screen'); else if (luz){ luz.release(); luz = null; } } catch(e){} };
const barra = ms => { const i = $('pa'); i.style.transition = 'none'; i.style.width = 0; i.offsetWidth; if (ms){ i.style.transition = 'width ' + ms + 'ms linear'; i.style.width = '100%'; } };
function estado(on){ suena = on; $('apa').classList.toggle('suena', on); $('ply').textContent = on ? '■ Parar' : '▶ Escuchar'; if (!on) barra(0); }
function para(){ ses++; calla(); estado(false); despierta(false); $('dHab').textContent = ''; luzGuion(-1); }
async function toca(){
  const me = ++ses, vivo = () => me === ses; calla(); estado(true); despierta(true);
  for (; bl < P.bloques.length; bl++){ pinta(); const T = turnos(P.bloques[bl]);
    for (let i = 0; i < T.length; i++){ const x = T[i]; $('dHab').textContent = '🗣️ ' + NOM[x.q]; luzGuion(bl, i);
      for (const [j, s] of x.t.split('*').entries()) if (s.trim()){ await di(s.replace(/^[\s,.;:]+/, '').trim(), j % 2 ? 'en' : 'es', x.q); if (!vivo()) return; }
      if (x.esp){ $('dHab').textContent = '✋ ¡Ahora tú!'; barra(PAUSA - 1000); await wait(PAUSA - 1000); if (!vivo()) return; barra(0); } else await wait(280); if (!vivo()) return; }
    await wait(700); if (!vivo()) return; }
  bl = 0; para(); oido(); pinta();
}
function oido(){ D.X.p[P.n] = today(); saveX(); $('dHab').textContent = '👏 ¡Programa escuchado!'; }

/* ---------- Pantalla ---------- */
function pinta(){
  $('dPro').textContent = 'Programa ' + P.n + ' · días ' + P.dias.join(' a ') + (D.X.p[P.n] ? ' · escuchado ✓' : ''); $('dBlo').textContent = P.titulo; if (suena) $('dBlo').textContent = P.bloques[bl].t;
  $('lis').innerHTML = P.bloques.map((b, i) => '<button data-b="' + i + '" aria-current="' + (i === bl) + '">' + esc(b.t) + '</button>').join(''); $('lis').querySelectorAll('button').forEach(b => b.onclick = () => salta(+b.dataset.b));
}
function salta(i){ i = Math.max(0, Math.min(P.bloques.length - 1, i)); bl = i; if (marcas){ $('au').currentTime = marcas[i] || 0; $('au').play().catch(() => {}); pinta(); } else { para(); pinta(); toca(); } }
const marcado = t => esc(t).split('*').map((s, j) => j % 2 ? '<i lang="en">' + s + '</i>' : s).join('');
function guion(){ $('gui').innerHTML = P.bloques.map((b, i) => '<h3 style="margin-top:16px">' + esc(b.t) + '</h3>' + turnos(b).map((x, j) => '<p id="g' + i + '-' + j + '"><b>' + NOM[x.q] + ':</b> ' + marcado(x.t) + '</p>').join('')).join(''); }
function luzGuion(i, j){ const v = $('gui').querySelector('.ya'); if (v) v.classList.remove('ya'); const p = $('g' + i + '-' + j); if (p) p.classList.add('ya'); }
$('ply').onclick = () => suena ? para() : toca(); $('ant').onclick = () => salta(bl - 1); $('sig').onclick = () => salta(bl + 1);

/* ---------- Voces naturales con Gemini ---------- */
let bd = null; const db = () => bd || (bd = new Promise(res => { try { const r = indexedDB.open('radio-reparto', 1); r.onupgradeneeded = () => r.result.createObjectStore('audio'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch(e){ res(null); } }));
const tx = async (m, f) => { const d = await db(); if (!d) return null; return new Promise(res => { try { const q = f(d.transaction('audio', m).objectStore('audio')); q.onsuccess = () => res(q.result ?? null); q.onerror = () => res(null); } catch(e){ res(null); } }); };
const clave = () => { try { return localStorage.getItem('ingles-gemini-key') || ''; } catch(e){ return ''; } };
/* Huella del guion: si se cambia un bloque, no vale el audio viejo */
const huella = b => { let h = 7; for (const c of JSON.stringify([b.l, b.ronda])) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); }, kB = i => 'b' + P.n + '-' + i + '-' + huella(P.bloques[i]), kP = () => 'p' + P.n + '-' + P.bloques.map(huella).join('');
function pcm(b64){          // WAV (o PCM pelado) de 16 bits → muestras
  const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  let a = 0, n = u.length, hz = 24000; const v = new DataView(u.buffer), id = o => String.fromCharCode(...u.subarray(o, o + 4));
  if (id(0) === 'RIFF'){ let o = 12; while (o + 8 <= u.length){ const L = v.getUint32(o + 4, true); if (id(o) === 'fmt ') hz = v.getUint32(o + 12, true); if (id(o) === 'data'){ a = o + 8; n = Math.min(L, u.length - a); break; } o += 8 + L + (L & 1); } }
  n -= n % 2; return { hz, x: new Int16Array(u.buffer.slice(a, a + n)) };
}
/* En las rondas, alarga los silencios largos para que dé tiempo a contestar */
function estira(x, hz){
  const w = Math.round(hz * .02), tr = []; let ini = -1;
  for (let i = 0; i + w <= x.length; i += w){ let m = 0; for (let j = i; j < i + w; j++) m = Math.max(m, Math.abs(x[j])); if (m < 330){ if (ini < 0) ini = i; } else { if (ini > 0 && i - ini > hz * .9) tr.push([ini, i]); ini = -1; } }
  const quiero = Math.round(hz * PAUSA / 1000), partes = []; let p = 0; tr.forEach(([a, b]) => { const falta = quiero - (b - a); if (falta > 0){ const c = (a + b) >> 1; partes.push(x.subarray(p, c), new Int16Array(falta)); p = c; } }); partes.push(x.subarray(p)); return partes;
}
async function pide(b, modelo){
  const T = turnos(b), q = [...new Set(T.map(x => x.q))];
  const cuerpo = { contents: [{ role: 'user', parts: T.map(x => ({ text: x.t.replace(/\*/g, '') + (x.esp ? ' <long pause>' : ''), speech_metadata: { speaker: NOM[x.q], style: ESTILO[x.q] } })) }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { multiSpeakerVoiceConfig: { speakerVoiceConfigs: q.map(k => ({ speaker: NOM[k], voiceConfig: { prebuiltVoiceConfig: { voiceName: VOZ[k] } } })) } } } };
  let r; try { r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + modelo + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave() }, body: JSON.stringify(cuerpo) }); } catch(e){ throw { red: 1 }; }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw { c: r.status, m: String(d.error && d.error.message || '') };
  const a = (((d.candidates || [])[0] || {}).content || {}).parts; const y = a && a.map(z => z.inlineData && z.inlineData.data).find(Boolean); if (!y) throw { vacio: 1 }; return pcm(y);
}
let creando = false, msg = ['', ''], hecho = 0;
const di2 = (m, k) => { msg = [m, k || '']; natural(); };
async function crea(){
  if (creando) return; creando = true; para(); const guarda = P, MOD = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']; let mi = 0; despierta(true);
  try {
    for (let i = 0; i < P.bloques.length; i++){ hecho = i; if (await tx('readonly', s => s.get(kB(i)))) continue;
      for (let intento = 0; ; intento++){ di2('Creando la parte ' + (i + 1) + ' de ' + P.bloques.length + '… Deja esta pantalla abierta.');
        const t0 = Date.now(); try { const a = await pide(P.bloques[i], MOD[mi]); await tx('readwrite', s => s.put(a, kB(i))); if (i < P.bloques.length - 1){ di2('Parte ' + (i + 1) + ' lista. Espero un poco, porque Google limita las peticiones por minuto…'); await wait(Math.max(0, 21000 - (Date.now() - t0))); } break; }
        catch(e){ if (e.red) throw 'No he podido conectar con Gemini. Comprueba internet y sigue después: lo hecho no se pierde.'; if (e.c === 401 || (e.c === 400 && /api.?key/i.test(e.m)) || e.c === 403) throw 'Gemini no acepta la clave. Revísala en Ajustes.';
          if (e.c === 404 || (e.c === 429 && intento >= 1)){ if (mi < 1){ mi++; intento = 0; continue; } throw e.c === 429 ? 'Has llegado al límite gratuito de hoy. Sigue mañana desde aquí: las ' + i + ' partes hechas están guardadas.' : 'Google ha cambiado sus voces. Díselo a Claude para que lo actualice.'; }
          if (intento >= 2) throw 'Gemini no ha podido crear esta parte. Prueba otra vez en unos minutos.'; di2('Gemini está ocupado. Espero un minuto y sigo…'); await wait(e.c === 429 ? 62000 : 8000); } } }
    di2('Montando el programa…'); await wait(50); if (!window.lamejs) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'vendor/lame.js'; s.onload = ok; s.onerror = () => ko('No he podido montar el audio. Prueba con internet.'); document.body.append(s); });
    let enc = null, hz = 0, tot = 0; const out = [], M = []; const mete = async x => { for (let p = 0; p < x.length; p += 1152 * 60){ const y = x.subarray(p, p + 1152 * 60); const z = enc.encodeBuffer(y); if (z.length) out.push(new Uint8Array(z)); tot += y.length; await wait(0); } };
    for (let i = 0; i < P.bloques.length; i++){ const a = await tx('readonly', s => s.get(kB(i))); if (!enc){ hz = a.hz; enc = new lamejs.Mp3Encoder(1, hz, 64); } M.push(tot / hz); for (const t of P.bloques[i].ronda ? estira(a.x, a.hz) : [a.x]) await mete(t); await mete(new Int16Array(Math.round(hz * .9))); }
    out.push(new Uint8Array(enc.flush())); await tx('readwrite', s => s.put({ b: new Blob(out, { type: 'audio/mpeg' }), M }, kP())); for (let i = 0; i < P.bloques.length; i++) await tx('readwrite', s => s.delete(kB(i)));
    di2('¡Programa listo! Ya puedes apagar la pantalla mientras lo oyes.', 'ok'); await audio();
  } catch(e){ di2(typeof e === 'string' ? e : 'No he podido crear el audio. Prueba otra vez.', 'err'); } finally { creando = false; if (!suena) despierta(false); if (P === guarda) natural(); }
}
let url = null; async function audio(){
  const g = await tx('readonly', s => s.get(kP())); if (url) URL.revokeObjectURL(url); url = null; marcas = g ? g.M : null; $('au').hidden = !g; $('man').hidden = !!g; if (!g) return;
  $('au').src = url = URL.createObjectURL(g.b); if ('mediaSession' in navigator) try { navigator.mediaSession.metadata = new MediaMetadata({ title: P.titulo, artist: 'Radio Reparto · Programa ' + P.n, artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] }); } catch(e){}
}
$('au').ontimeupdate = () => { if (!marcas) return; let i = 0; marcas.forEach((m, j) => { if ($('au').currentTime >= m - .05) i = j; }); if (i !== bl){ bl = i; pinta(); } };
$('au').onplay = () => { suena = true; $('apa').classList.add('suena'); pinta(); }; $('au').onpause = () => { suena = false; $('apa').classList.remove('suena'); pinta(); }; $('au').onended = () => { bl = 0; oido(); pinta(); };
function baja(b, n){ const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
function natural(){
  $('natu').innerHTML = '<h3>✨ Voces naturales</h3>' + (marcas ? '<p class="nota">Estás oyendo la versión con voces de Gemini. Son de una IA y pueden decir algo raro.</p><div class="fila"><button class="secund" id="nB">⇩ Guardar MP3</button><button class="secund" id="nX">Volver a las del móvil</button></div>'
    : '<p class="nota">La app le pide a Gemini que lea este guion con voces muy reales y lo guarda aquí como un pódcast. Se hace una sola vez y tarda unos minutos.</p>' + (creando ? '<div class="barra-p"><i style="width:' + 100 * hecho / P.bloques.length + '%"></i></div>' : clave() ? '<button class="grande" id="nC">Crear el programa</button>' : '<p>Hace falta tu clave de Gemini. Ponla en <a href="index.html#ajustes">⚙️ Ajustes</a>.</p>')) + '<p class="status ' + msg[1] + '" role="status">' + esc(msg[0]) + '</p>';
  if ($('nC')) $('nC').onclick = crea; if ($('nB')) $('nB').onclick = async () => { const g = await tx('readonly', s => s.get(kP())); if (g) baja(g.b, 'radio-reparto-' + P.n + '.mp3'); };
  if ($('nX')) $('nX').onclick = async () => { $('au').pause(); await tx('readwrite', s => s.delete(kP())); msg = ['', '']; await audio(); natural(); pinta(); };
}
window.RADIO_SUENA = () => suena;

/* ---------- Apuntes para NotebookLM ---------- */
$('apu').onclick = () => { const L = ['CURSO DE INGLÉS PARA REPARTIDORES · APUNTES DE LOS DÍAS ' + P.dias.join(' A '), 'El alumno es español, trabaja de repartidor y tiene un nivel básico. El inglés es británico.', ''];
  C.filter(d => d.dia >= P.dias[0] && d.dia <= P.dias[1]).forEach(d => { L.push('DÍA ' + d.dia + ': ' + d.tema.toUpperCase(), '', 'Palabras:'); d.palabras.forEach(p => L.push('- ' + p[0] + ' = ' + p[2] + '. Ejemplo: ' + p[3] + ' (' + p[4] + ')')); L.push('', 'Diálogo «' + d.titulo + '»:'); d.dialogo.forEach(l => L.push(l[0] + ': ' + l[1] + ' (' + l[2] + ')')); L.push('', 'Gramática:'); d.notas.forEach(n => L.push('- ' + n.replace(/\*/g, ''))); L.push('', 'Frases para traducir:'); d.ejercicio.forEach(e => L.push('- ' + e[0] + ' = ' + e[1])); L.push(''); });
  baja(new Blob([L.join('\n')], { type: 'text/plain;charset=utf-8' }), 'radio-reparto-' + P.n + '-apuntes.txt'); $('nSt').textContent = 'Apuntes descargados.'; };
const INS = 'Haced un programa de radio para un español con inglés básico. Explicad en español de España y decid los ejemplos en inglés británico, despacio. Primero, la historia de Leo y Bob. Después, la gramática con ejemplos. Al final, diez frases: una persona la dice en español, deja una pausa larga para que el oyente conteste y la otra la dice en inglés. Con humor y sin inventar reglas.';
$('ins').onclick = async () => { try { await navigator.clipboard.writeText(INS); $('nSt').textContent = 'Instrucciones copiadas.'; } catch(e){ $('nSt').textContent = INS; } };

load().then(async () => { guion(); await audio(); natural(); pinta(); if (window.MiVozDrive) MiVozDrive.mount(window.Datos.drive().filter(p => p.name === 'leccion'), null, $('driveChip')); });
})();
