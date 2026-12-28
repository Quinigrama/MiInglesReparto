/* Mi Inglés de Reparto · la lección del día, al estilo Assimil, y la segunda ola.
   Orden: escuchar → leer con la traducción → repetir → notas → decirlo en inglés. Los mems de Campayo salen al tocar una palabra.
   El progreso (D.X) se guarda en datos.js. */
(() => {
const C = window.CURSO, MEMS = window.MEMS, { D, load, today, saveX, olaHoy, leccionHoy, OLA } = window.Datos;
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
let d = C[0], ses = 0, hechos = new Set();

/* ---------- Voz: cada personaje, la suya ---------- */
let voz = []; const voces = () => { try { voz = speechSynthesis.getVoices(); } catch(e){} }; if ('speechSynthesis' in window){ voces(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', voces); }
const hush = () => { try { speechSynthesis.cancel(); } catch(e){} };
function di(t, quien, rate){
  return new Promise(res => { const t0 = Date.now(); let fin = false; const f = async () => { if (fin) return; fin = true; const falta = 500 - (Date.now() - t0); if (falta > 0) await wait(falta); res(); };
    if (!('speechSynthesis' in window)) return f(); hush(); const u = new SpeechSynthesisUtterance(t), gb = voz.filter(v => /^en[-_]GB/i.test(v.lang)), l = gb.length ? gb : voz.filter(v => /^en/i.test(v.lang)), ws = [...new Set(d.dialogo.map(x => x[0]))], i = Math.max(0, ws.indexOf(quien));
    if (l.length) u.voice = l[i % l.length]; u.lang = u.voice ? u.voice.lang : 'en-GB'; u.rate = rate || .92; u.pitch = quien === 'Bob' ? .7 : [1, 1.2, .85, 1.1][i % 4]; u.onend = u.onerror = f; setTimeout(f, 4000 + t.length * 160 / u.rate); speechSynthesis.speak(u); });
}

/* ---------- Mems ---------- */
const IRR = { have: '|has', move: '|moving', write: '|writing', drop: '|dropped|dropping', wrap: '|wrapped|wrapping' };
function marca(t){          // subraya las palabras del día dentro de la frase
  const hs = []; d.palabras.forEach((p, i) => { const r = new RegExp("(?<![a-z'])(" + p[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:s|es|ing|ed|d)?' + (IRR[p[0]] || '') + ")(?![a-z]|'t)", 'gi'); let m; while ((m = r.exec(t))) hs.push([m.index, m[0].length, i]); });
  hs.sort((a, b) => a[0] - b[0] || b[1] - a[1]); let h = '', k = 0; hs.forEach(([a, n, i]) => { if (a < k) return; h += esc(t.slice(k, a)) + '<button class="pal" data-p="' + i + '">' + esc(t.slice(a, a + n)) + '</button>'; k = a + n; }); return h + esc(t.slice(k));
}
function mem(p){
  const mio = D.MY[p[0]] || {}, m = MEMS[p[0]] || ['💡', ''], a = mio.as || p[5], i = mio.as ? -1 : a.toLowerCase().indexOf(m[1].toLowerCase());
  ventana('<div class="mem2" style="display:grid;gap:8px"><h2 lang="en">' + esc(p[0]) + '</h2><p><span class="fig">«' + esc(p[1]) + '»</span> · <b>' + esc(p[2]) + '</b></p><div class="sc" aria-hidden="true">' + esc(mio.sc || m[0]) + '</div><p>' + (i < 0 || !m[1] ? esc(a) : esc(a.slice(0, i)) + '<b class="k">' + esc(a.slice(i, i + m[1].length)) + '</b>' + esc(a.slice(i + m[1].length))) + '</p></div>'); di(p[0]);
}
function ventana(h, txt, f){ $('ventana').innerHTML = h + '<button class="grande" id="vx">' + (txt || 'Seguir') + '</button>'; $('velo').hidden = false; $('vx').onclick = () => { $('velo').hidden = true; f && f(); }; $('vx').focus(); }
$('velo').onclick = e => { if (e.target === $('velo')) $('velo').hidden = true; };
addEventListener('keydown', e => { if (e.key === 'Escape') $('velo').hidden = true; });

/* ---------- La lección ---------- */
const P5 = [['👂', 'Escucha'], ['📖', 'Lee'], ['🗣️', 'Repite'], ['📝', 'Notas'], ['✍️', 'Dilo']];
function marco(i, html){
  ses++; hush(); $('cab').textContent = '📖 Día ' + d.dia; $('caja').innerHTML = '<div class="pasos5">' + P5.map((p, j) => '<button data-j="' + j + '" class="' + (hechos.has(j) ? 'ok' : '') + '"' + (i === j ? ' aria-current="step"' : '') + '><b aria-hidden="true">' + (hechos.has(j) && i !== j ? '✓' : p[0]) + '</b>' + p[1] + '</button>').join('') + '</div>' + html;
  $('caja').querySelectorAll('[data-j]').forEach(b => b.onclick = () => paso(+b.dataset.j)); scrollTo(0, 0); return ses;
}
const sigue = (i, t) => { $('sig').textContent = t; $('sig').onclick = () => { hechos.add(i); i < 4 ? paso(i + 1) : fin(); }; };
const paso = i => [escucha, lee, repite, notas, dilo][i]();
const cara = w => w === 'Bob' ? '<svg><use href="#bob"/></svg>' : esc((w || '?').replace(/^(Mrs|Mr|Miss) /, '')[0]);

function escucha(){
  const me = marco(0, '<div class="tit"><h1 lang="en">' + esc(d.titulo) + '</h1><p>' + esc(d.tema) + '</p></div><p class="guia">Escucha el diálogo entero sin leer nada. No intentes entenderlo todo: quédate con lo que te suene.</p>' +
    '<div class="escena" id="esc"><div class="cara" id="car">👂</div><div class="quien" id="qu">' + d.dialogo.length + ' frases</div><div class="barra-p"><i id="pr" style="width:0"></i></div></div>' +
    '<div class="dos"><button class="secund" id="ply">▶ Escuchar</button><button class="secund" id="len">🐢 Despacio</button></div><button class="grande" id="sig"></button>');
  let run = 0; const toca = async r => { const k = ++run; $('ply').textContent = '■ Parar'; $('esc').classList.add('suena');
    for (let i = 0; i < d.dialogo.length; i++){ const l = d.dialogo[i]; $('car').innerHTML = cara(l[0]); $('qu').textContent = l[0]; await di(l[1], l[0], r); if (me !== ses || k !== run) return; $('pr').style.width = 100 * (i + 1) / d.dialogo.length + '%'; await wait(350); if (me !== ses || k !== run) return; } para(); };
  const para = () => { run++; hush(); $('ply').textContent = '▶ Otra vez'; $('esc').classList.remove('suena'); };
  $('ply').onclick = () => $('ply').textContent[0] === '■' ? para() : toca(); $('len').onclick = () => toca(.7); sigue(0, 'Ahora, a leerlo →');
}
function lee(){
  let ver = true, run = 0; const me = marco(1, '<p class="guia">Lee cada frase con su traducción. Las palabras subrayadas son las 10 del día: tócalas para ver su mem.</p><div class="dos"><button class="secund" id="todo">🔊 Todo</button><button class="secund" id="tr">🙈 Español</button></div><div class="dial">' +
    d.dialogo.map((l, i) => '<div class="lin"><button data-l="' + i + '" aria-label="Oír la frase">🔊</button><div><small>' + esc(l[0]) + '</small><p class="en" lang="en">' + marca(l[1]) + '</p><p class="es">' + esc(l[2]) + '</p></div></div>').join('') + '</div><button class="grande" id="sig"></button>');
  const L = [...$('caja').querySelectorAll('.lin')], luz = i => L.forEach((x, j) => x.classList.toggle('ya', i === j)), para = () => { run++; hush(); luz(-1); if ($('todo')) $('todo').textContent = '🔊 Todo'; };
  L.forEach((x, i) => x.querySelector('[data-l]').onclick = async () => { para(); const k = run; luz(i); await di(d.dialogo[i][1], d.dialogo[i][0]); if (k === run && me === ses) luz(-1); });
  $('caja').querySelectorAll('.pal').forEach(b => b.onclick = () => { para(); mem(d.palabras[+b.dataset.p]); });
  $('todo').onclick = async () => { if ($('todo').textContent[0] === '■') return para(); para(); const k = run; $('todo').textContent = '■ Parar'; for (let i = 0; i < L.length; i++){ luz(i); L[i].scrollIntoView({ block: 'center', behavior: 'smooth' }); await di(d.dialogo[i][1], d.dialogo[i][0]); if (k !== run || me !== ses) return; await wait(300); if (k !== run || me !== ses) return; } para(); };
  $('tr').onclick = () => { ver = !ver; $('caja').querySelectorAll('.es').forEach(e => e.hidden = !ver); $('tr').textContent = ver ? '🙈 Español' : '👁 Español'; }; sigue(1, 'Ahora, a repetir →');
}
function repite(){
  let i = 0, run = 0; const n = d.dialogo.length, me = marco(2, '<p class="guia">Oyes una frase y la repites en voz alta durante la pausa, imitando el ritmo.</p><div class="tarjeta"><p class="turno" id="tu"></p><p class="en" lang="en" id="fr"></p><p class="es" style="font-size:17px;font-weight:400;color:#ffd3a8" id="fe"></p><div class="pausa"><i id="pa"></i></div></div><div class="dos"><button class="secund" id="ant">← Anterior</button><button class="secund" id="pos">Siguiente →</button></div><button class="grande online" id="ply">▶ Empezar</button><a class="boton secund" href="curso.html?dia=' + d.dia + '">🎙️ Grabarme y comparar</a><button class="grande" id="sig"></button>');
  const pon = t => { const l = d.dialogo[i]; $('tu').textContent = t || l[0] + ' · ' + (i + 1) + ' de ' + n; $('fr').textContent = l[1]; $('fe').textContent = l[2]; $('ant').disabled = !i; $('pos').disabled = i === n - 1; }, cero = () => { $('pa').style.transition = 'none'; $('pa').style.width = 0; $('pa').offsetWidth; };
  const para = () => { run++; hush(); cero(); $('ply').textContent = '▶ Seguir'; pon(); };
  const toca = async () => { const k = ++run, vivo = () => k === run && me === ses; $('ply').textContent = '■ Parar';
    while (vivo()){ const l = d.dialogo[i]; cero(); pon('👂 ' + l[0]); await di(l[1], l[0]); if (!vivo()) return; const ms = 1500 + l[1].length * 85; $('tu').textContent = '🗣️ ¡Ahora tú!'; $('pa').style.transition = 'width ' + ms + 'ms linear'; $('pa').style.width = '100%'; await wait(ms); if (!vivo()) return; if (i === n - 1){ para(); $('ply').textContent = '↻ Otra vez'; $('tu').textContent = '👏 ¡Diálogo repetido!'; i = 0; return; } i++; } };
  $('ply').onclick = () => $('ply').textContent[0] === '■' ? para() : toca(); $('ant').onclick = () => { i--; para(); }; $('pos').onclick = () => { i++; para(); }; pon(); sigue(2, 'A las notas →');
}
function notas(){ marco(3, '<p class="guia">Tres cosas que ya has visto en el diálogo. No hay que memorizarlas: solo ponen nombre a lo que te sonaba.</p>' + d.notas.map(t => '<p class="nt">' + esc(t).replace(/\*([^*]+)\*/g, '<i lang="en">$1</i>') + '</p>').join('') + '<button class="grande" id="sig"></button>'); sigue(3, 'Último paso: dilo tú →'); }

/* Tarjetas «español → dilo en inglés → comprueba». Las usan el último paso y la segunda ola. */
function tarjetas(lista, me, alFin){
  let i = 0, bien = 0; const caja = $('tj');
  const una = () => { const [es, en, w] = lista[i]; caja.innerHTML = '<div class="tarjeta"><p class="turno">' + (w ? esc(w) + ' · ' : '') + (i + 1) + ' de ' + lista.length + '</p><p class="es">' + esc(es) + '</p><p class="en" lang="en" id="sol" hidden>' + esc(en) + '</p></div><button class="grande online" id="vr">Ya lo he dicho: comprobar</button>'; 
    $('vr').onclick = () => { $('sol').hidden = false; di(en, w); $('vr').outerHTML = '<div class="dos"><button class="grande no" id="ko">Casi</button><button class="grande online" id="ok">¡Me ha salido!</button></div><button class="secund" id="ot">🔊 Oírla otra vez</button>';
      const f = b => { if (me !== ses) return; hush(); if (b) bien++; ++i < lista.length ? una() : alFin(bien); }; $('ko').onclick = () => f(0); $('ok').onclick = () => f(1); $('ot').onclick = () => di(en, w); }; }; una();
}
function dilo(){ const me = marco(4, '<p class="guia">Dilo en inglés en voz alta, sin mirar. Después compruebas.</p><div id="tj" style="display:grid;gap:14px"></div>'); tarjetas(d.ejercicio, me, () => { hechos.add(4); fin(); }); }
function fin(){
  hush(); D.X.h[d.dia] = today(); saveX(); const k = olaHoy(); if (d.dia >= OLA && k) return ola(k, d.dia);
  final();
}
function final(){
  const nx = C.find(x => x.dia > d.dia && !D.X.h[x.dia]);
  marco(-1, '<div class="escena"><div class="cara"><svg><use href="#bob"/></svg></div><h1 style="font-size:32px">¡Lección hecha!</h1><p style="margin:0">Día ' + d.dia + ' · ' + esc(d.titulo) + '</p></div>' + (nx ? '<button class="grande" id="nx">📖 Día ' + nx.dia + ' · ' + esc(nx.titulo) + '</button>' : '') + '<a class="boton secund" href="oido.html?dia=' + d.dia + '">🎧 Entrenar el oído con este diálogo</a><a class="boton secund" href="index.html">Volver al inicio</a>');
  if (nx) $('nx').onclick = () => abre(nx.dia);
}

/* ---------- La segunda ola ---------- */
function ola(n, tras){
  d = C.find(x => x.dia === n); ses++; hush(); const me = ses; $('cab').textContent = '🌊 Segunda ola';
  $('caja').innerHTML = '<div class="tit"><h1 lang="en">' + esc(d.titulo) + '</h1><p>Día ' + n + ', un viejo conocido</p></div>' + (tras ? '<p class="nt">✅ Lección ' + tras + ' hecha. Y ahora vuelve un diálogo antiguo.</p>' : '') + '<p class="guia">Ahora al revés: lees el español y dices cada frase del diálogo en inglés.</p><div id="tj" style="display:grid;gap:14px"></div>' + (tras ? '<button class="secund" id="lu">Dejarla para luego</button>' : ''); scrollTo(0, 0); if (tras) $('lu').onclick = () => { d = C.find(x => x.dia === tras); final(); };
  tarjetas(d.dialogo.map(l => [l[2], l[1], l[0]]), me, b => { D.X.o[n] = { t: today(), n: b }; saveX(); const sg = tras ? C.find(x => x.dia > tras && !D.X.h[x.dia]) : null; $('caja').innerHTML = '<div class="escena"><div class="cara"><svg><use href="#bob"/></svg></div><h1 style="font-size:32px">' + b + ' de ' + d.dialogo.length + '</h1><p style="margin:0">' + (b >= d.dialogo.length * .8 ? '¡Esto ya lo dices tú solo!' : 'Es normal que cueste: antes solo lo entendías, ahora lo dices.') + '</p></div>' + (sg ? '<button class="grande" id="sg">📖 Día ' + sg.dia + ' · ' + esc(sg.titulo) + '</button>' : '') + '<button class="' + (sg ? 'secund' : 'grande') + '" id="rp">↻ Otra vez</button><button class="secund" id="lc">📖 Repasar la lección</button><a class="boton secund" href="index.html">Volver al inicio</a>'; if (sg) $('sg').onclick = () => abre(sg.dia); $('rp').onclick = () => ola(n); $('lc').onclick = () => abre(n); });
}

/* ---------- Elegir día ---------- */
function abre(n){ d = C.find(x => x.dia === n) || C[0]; hechos = new Set(D.X.h[d.dia] ? [0, 1, 2, 3, 4] : []); $('velo').hidden = true; escucha(); }
$('bDias').onclick = () => { hush(); const k = olaHoy() || 1; ventana('<h2>Elige el día</h2><div class="dias">' + C.map(x => '<button data-d="' + x.dia + '" class="' + (x.dia === d.dia ? 'hoy' : D.X.h[x.dia] ? 'ok' : '') + '" aria-label="Día ' + x.dia + ', ' + esc(x.tema) + '">' + x.dia + '</button>').join('') + '</div><button class="secund" id="vo">🌊 Segunda ola con el día ' + k + '</button>', 'Cerrar'); $('ventana').querySelectorAll('[data-d]').forEach(b => b.onclick = () => abre(+b.dataset.d)); $('vo').onclick = () => { $('velo').hidden = true; ola(k); }; };
load().then(() => { const n = leccionHoy(), k = olaHoy(); D.X.h[n] && k ? ola(k) : abre(n);
  /* Si Drive ya está conectado, lo que hagas aquí se sube solo (el botón está en la portada) */
  if (window.MiVozDrive) MiVozDrive.mount(window.Datos.drive().filter(p => p.name === 'leccion')); });
})();
