/* Mi Inglés de Reparto · tus grabaciones. En el almacén «audio», cada frase tiene su clave y, si la has repetido, «1:clave» guarda la primera.
   En «kv», «fechas» dice cuándo se grabó cada una (las de antes del 29/12/2026 no tienen fecha). */
window.Voces = (() => {
const num = v => Number.isFinite(+v) ? +v : 0;
/* Junta las grabaciones de una copia con las de aquí: vale la más nueva de cada frase, la más antigua como «primera», y no se pierde ninguna de las dos.
   ya: claves que hay (Set) · fe: fechas de aquí · get/put: leer y guardar un audio. Devuelve cuántas han entrado. */
async function juntar(d, ya, fe, get, put){
  const F = d.fechas || {}, A = d.audio || {}; let n = 0;
  for (const [k, u] of Object.entries(A)){
    if (!/^data:audio\//.test(u)) continue; const una = k.startsWith('1:'), f = num(F[k]), m = num(fe[k]);
    if (ya.has(k) && !(una ? f && m && f < m : f > m)) continue;
    if (!una && ya.has(k) && !ya.has('1:' + k) && !A['1:' + k]){ const b = await get(k); if (b){ await put('1:' + k, b); ya.add('1:' + k); if (m) fe['1:' + k] = m; } }
    await put(k, await (await fetch(u)).blob()); ya.add(k); if (f) fe[k] = f; else delete fe[k]; n++;
  }
  return n;
}
/* ZIP sin comprimir: lista de { n: 'carpeta/archivo.wav', b: Blob } */
const TB = Array.from({ length: 256 }, (_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xEDB88320 ^ (i >>> 1) : i >>> 1; return i >>> 0; });
async function zip(lista){
  const out = [], fin = []; let pos = 0, tam = 0; const h = new Date(), hora = h.getHours() << 11 | h.getMinutes() << 5 | h.getSeconds() >> 1, dia = (h.getFullYear() - 1980) << 9 | (h.getMonth() + 1) << 5 | h.getDate();
  for (const { n, b } of lista){
    const x = new Uint8Array(await b.arrayBuffer()), nom = new TextEncoder().encode(n); let c = 0xFFFFFFFF; for (let i = 0; i < x.length; i++) c = TB[(c ^ x[i]) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
    const cab = new DataView(new ArrayBuffer(26)); [[0, 20], [2, 0x800], [4, 0], [6, hora], [8, dia]].forEach(([o, v]) => cab.setUint16(o, v, true)); cab.setUint32(10, c, true); cab.setUint32(14, x.length, true); cab.setUint32(18, x.length, true); cab.setUint16(22, nom.length, true);
    const cen = new DataView(new ArrayBuffer(16)); cen.setUint32(12, pos, true);
    out.push(new Uint8Array([80, 75, 3, 4]), cab.buffer, nom, b); fin.push(new Uint8Array([80, 75, 1, 2, 20, 0]), cab.buffer, cen.buffer.slice(2), nom); pos += 30 + nom.length + x.length; tam += 46 + nom.length;
  }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, lista.length, true); e.setUint16(10, lista.length, true); e.setUint32(12, tam, true); e.setUint32(16, pos, true);
  return new Blob([...out, ...fin, e.buffer], { type: 'application/zip' });
}
return { juntar, zip };
})();
