// Carga la web (site/app.js) en Node con un DOM mínimo simulado y los datos de site/data, para probar
// el buscador y construir exactamente los mismos fragmentos que la web envía al asistente.
import { readFileSync, existsSync } from 'node:fs';

export async function cargaWeb() {
  const raiz = new URL('../site/', import.meta.url);
  const el = () => new Proxy(function () {}, { get: (t, k) => k === 'hidden' ? true : ['textContent', 'innerHTML', 'value'].includes(k) ? '' : el(), set: () => true, apply: () => el() });
  globalThis.document = { querySelector: () => el(), querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {}, toggle() {} } }, contains: () => false, createElement: () => el(), title: '' };
  globalThis.window = globalThis;
  globalThis.location = { search: '?debug', hash: '', protocol: 'file:' };
  globalThis.addEventListener = () => {}; globalThis.scrollTo = () => {};
  const mem = {}; globalThis.localStorage = globalThis.sessionStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem() {} };
  Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
  const fetchReal = globalThis.fetch;
  globalThis.fetch = async (u, o) => {
    if (/^https?:/.test(String(u))) return fetchReal(u, o);
    const p = new URL(u, raiz); return { ok: existsSync(p), json: async () => JSON.parse(readFileSync(p, 'utf8')) };
  };
  (0, eval)(readFileSync(new URL('app.js', raiz), 'utf8'));
  await new Promise(r => setTimeout(r, 50));
  const nd = window.__nd;
  await nd.articulos();
  globalThis.fetch = fetchReal;
  // Fragmentos de la primera pregunta, como en pregunta() de la web: artículos encontrados y puntos clave.
  nd.fragmentos = q => {
    const ts = nd.terms(q);
    const ar = ts.length ? nd.buscaArticulos(ts, q) : [], pu = ts.length ? nd.buscaPuntos(ts, q) : [];
    return [...ar.map(h => nd.fragArt(h, q)), ...pu.map(nd.fragPunto)].slice(0, 10);
  };
  return nd;
}
