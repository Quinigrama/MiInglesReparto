/* Mi Inglés de Reparto · la IA (Gemini, Claude o DeepSeek) y su clave.
   Las claves se guardan solo en este navegador, con los mismos nombres que en Mi Voz: si ya las pusiste allí, valen aquí. No van a Drive ni a la copia. */
(() => {
const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch(e){ return d; } }, set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch(e){} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
async function req(n, url, opt){
  let r; try { r = await fetch(url, opt); } catch(e){ throw new Error('No he podido conectar con ' + n + '. Comprueba internet.'); }
  const d = await r.json().catch(() => ({})); if (r.ok) return d; const c = r.status, m = String(d.error && (d.error.message || d.error) || '');
  throw new Error(c === 401 || (c === 400 && /api.?key/i.test(m)) ? 'La clave de ' + n + ' no es válida.' : c === 402 || /credit|balance/i.test(m) ? 'Tu cuenta de ' + n + ' no tiene saldo.' : c === 403 ? 'La clave de ' + n + ' no tiene permiso.' : c === 404 ? 'Ese modelo de ' + n + ' ya no existe. Elige otro en Ajustes.' : c === 429 ? 'Has llegado al límite de ' + n + ' por ahora. Espera un minuto.' : c >= 500 ? n + ' está saturado. Prueba en unos segundos.' : n + ' no ha podido responder.');
}
const link = (u, t) => '<a href="' + u + '" target="_blank" rel="noopener">' + t + '</a>', J = { 'Content-Type': 'application/json' }, G = 'https://generativelanguage.googleapis.com/v1beta/';
const P = {
  gemini: { n: 'Gemini', def: 'gemini-flash-latest', ay: 'De Google, con capa gratuita. Saca tu clave en ' + link('https://aistudio.google.com/apikey', 'aistudio.google.com/apikey') + '. En la capa gratuita Google puede usar lo que le mandas para mejorar sus productos: no digas datos personales.',
    async models(k){ const d = await req('Gemini', G + 'models?pageSize=200', { headers: { 'x-goog-api-key': k } }), ver = n => parseFloat((n.match(/gemini-([\d.]+)/) || [0, 99])[1]);
      return (d.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, '')).filter(n => /^gemini-[\d.]+-flash(-lite)?$|^gemini-flash(-lite)?-latest$/.test(n)).sort((a, b) => ver(b) - ver(a) || /lite/.test(a) - /lite/.test(b)); },
    async ask(t, m, k){ const d = await req('Gemini', G + 'models/' + encodeURIComponent(m) + ':generateContent', { method: 'POST', headers: { ...J, 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: t }] }], generationConfig: { temperature: .4, responseMimeType: 'application/json' } }) });
      const c = d.candidates && d.candidates[0]; return c && c.content && c.content.parts ? c.content.parts.map(p => p.text || '').join('') : ''; } },
  claude: { n: 'Claude', def: '', ay: 'De Anthropic, de pago por uso. Saca tu clave en ' + link('https://console.anthropic.com/settings/keys', 'console.anthropic.com') + '. Los modelos Haiku son los más baratos.',
    h: k => ({ ...J, 'x-api-key': k, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }),
    async models(k){ const d = await req('Claude', 'https://api.anthropic.com/v1/models?limit=100', { headers: this.h(k) }), r = i => /haiku/.test(i) ? 0 : /sonnet/.test(i) ? 1 : 2; return (d.data || []).map(m => m.id).filter(i => /haiku|sonnet|opus/.test(i)).sort((a, b) => r(a) - r(b)); },
    async ask(t, m, k){ const d = await req('Claude', 'https://api.anthropic.com/v1/messages', { method: 'POST', headers: this.h(k), body: JSON.stringify({ model: m, max_tokens: 1024, messages: [{ role: 'user', content: t }] }) }); return (d.content || []).filter(b => b.type === 'text').map(b => b.text).join(''); } },
  deepseek: { n: 'DeepSeek', def: 'deepseek-flash', ay: 'De pago por uso y muy barato. Saca tu clave en ' + link('https://platform.deepseek.com/api_keys', 'platform.deepseek.com') + '.',
    h: k => ({ ...J, Authorization: 'Bearer ' + k }),
    async models(k){ const d = await req('DeepSeek', 'https://api.deepseek.com/models', { headers: this.h(k) }); return (d.data || []).map(m => m.id).filter(i => !/vision/.test(i)); },
    async ask(t, m, k){ const d = await req('DeepSeek', 'https://api.deepseek.com/chat/completions', { method: 'POST', headers: this.h(k), body: JSON.stringify({ model: m, max_tokens: 2048, temperature: .4, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: t }] }) }); return d.choices && d.choices[0] ? d.choices[0].message.content || '' : ''; } }
};
const id = () => { const p = get('ingles-ai-prov', 'gemini'); return P[p] ? p : 'gemini'; }, key = () => get('ingles-' + id() + '-key', ''), model = () => get('ingles-' + id() + '-model', P[id()].def);
async function pide(texto){          // devuelve el objeto JSON que contesta la IA
  if (!key()) throw new Error('Falta la clave de ' + P[id()].n + '. Ponla en Ajustes.'); let m = model();
  if (!m){ m = (await P[id()].models(key()))[0]; if (!m) throw new Error('Elige un modelo en Ajustes.'); set('ingles-' + id() + '-model', m); }
  const r = await P[id()].ask(texto, m, key()); try { return JSON.parse(r.match(/\{[\s\S]*\}/)[0]); } catch(e){ throw new Error('La respuesta ha llegado rota. Vuelve a probar.'); }
}
function mount(el){                  // el recuadro de Ajustes
  let modelos = [], msg = ['', ''];
  const pinta = () => { const p = P[id()], k = key(), l = [...new Set([model(), p.def, ...modelos].filter(Boolean))];
    el.innerHTML = '<p class="nota">Corrige el reto de la lección' + (id() === 'gemini' ? ' y escucha tu voz' : '. Para que escuche tu voz en «Tu voz y la máquina» hace falta la de Gemini') + '. Es opcional.</p><label class="campo">Quién corrige<select id="iaP">' + Object.keys(P).map(i => '<option value="' + i + '"' + (i === id() ? ' selected' : '') + '>' + P[i].n + '</option>').join('') + '</select></label>' +
      '<p class="nota">' + p.ay + '</p><label class="campo">' + (k ? 'Clave guardada ✓ Pega otra para cambiarla' : 'Pega aquí tu clave') + '<input type="password" id="iaK" autocomplete="off" spellcheck="false"></label>' + (l.length ? '<label class="campo">Modelo<select id="iaM">' + l.map(m => '<option' + (m === model() ? ' selected' : '') + '>' + esc(m) + '</option>').join('') + '</select></label>' : '') +
      '<div class="fila"><button class="secund" id="iaS">Guardar y probar</button>' + (k ? '<button class="secund" id="iaD">Borrar clave</button>' : '') + '</div><p class="status ' + msg[1] + '" role="status">' + esc(msg[0]) + '</p><p class="nota">La clave se queda solo en este navegador: no va a Drive ni a la copia.</p>';
    const $ = i => el.querySelector('#' + i);
    $('iaP').onchange = e => { set('ingles-ai-prov', e.target.value); modelos = []; msg = ['', '']; pinta(); }; if ($('iaM')) $('iaM').onchange = e => set('ingles-' + id() + '-model', e.target.value);
    if ($('iaD')) $('iaD').onclick = () => { set('ingles-' + id() + '-key', ''); msg = ['Clave borrada.', '']; pinta(); };
    $('iaS').onclick = async () => { const nueva = $('iaK').value.trim(), quien = id(), v = key(); if (!nueva && !v){ msg = ['Primero pega la clave.', 'err']; return pinta(); } $('iaS').disabled = true; $('iaS').textContent = 'Probando…';
      try { const ms = await P[quien].models(nueva || v); if (nueva) set('ingles-' + quien + '-key', nueva); if (quien !== id()) return; modelos = ms; if (!model() && ms[0]) set('ingles-' + quien + '-model', ms[0]); msg = ['La clave funciona ✓', 'ok']; } catch(e){ msg = [e.message, 'err']; } pinta(); }; };
  pinta();
}
window.IA = { pide, mount, hay: () => !!key(), nombre: () => P[id()].n };
})();
