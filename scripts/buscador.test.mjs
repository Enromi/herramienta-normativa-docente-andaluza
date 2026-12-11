// Pruebas del buscador de la web (site/app.js) con los datos publicados en site/data.
// Carga la aplicación con un DOM mínimo simulado y comprueba que preguntas reales encuentran sus artículos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const raiz = new URL('../site/', import.meta.url);
const el = () => new Proxy(function () {}, { get: (t, k) => k === 'hidden' ? true : ['textContent', 'innerHTML', 'value'].includes(k) ? '' : el(), set: () => true, apply: () => el() });
globalThis.document = { querySelector: () => el(), querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {}, toggle() {} } }, contains: () => false, createElement: () => el(), title: '' };
globalThis.window = globalThis;
globalThis.location = { search: '?debug', hash: '', protocol: 'file:' };
globalThis.addEventListener = () => {}; globalThis.scrollTo = () => {};
const mem = {}; globalThis.localStorage = globalThis.sessionStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem() {} };
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
globalThis.fetch = async u => { const p = new URL(u, raiz); return { ok: existsSync(p), json: async () => JSON.parse(readFileSync(p, 'utf8')) }; };
(0, eval)(readFileSync(new URL('app.js', raiz), 'utf8'));
await new Promise(r => setTimeout(r, 50));
const nd = window.__nd;
await nd.articulos();
const busca = q => nd.buscaArticulos(nd.terms(q), q).map(h => `${h.a.n} ${h.a.r}`);

test('materias de Tecnología en ESO y Bachillerato: los artículos que ordenan cada curso', () => {
  const r = busca('materias de ESO y Bachillerato relacionadas con la Tecnología');
  for (const k of ['o-eso Artículo 5', 'o-eso Artículo 6', 'o-bach Artículo 6', 'o-bach Artículo 7', 'd102 Artículo 9', 'd102 Artículo 10', 'd103 Artículo 10', 'd103 Artículo 11'])
    assert.ok(r.includes(k), `falta ${k}: ${r.join(' | ')}`);
});

test('el texto que recibe el asistente incluye la línea de la materia aunque el artículo sea largo', () => {
  const q = 'materias de ESO y Bachillerato relacionadas con la Tecnología';
  const h = nd.buscaArticulos(nd.terms(q), q).find(h => h.a.n === 'o-bach' && h.a.r === 'Artículo 7');
  const f = nd.fragArt(h, q);
  assert.ok(f.texto.length <= 2400, `demasiado largo: ${f.texto.length}`);
  assert.match(f.texto, /Tecnología e Ingeniería II/);
});

test('preguntas habituales siguen encontrando su artículo principal', () => {
  const casos = [
    ['¿Con cuántas suspensas se promociona en ESO?', ['o-eso Artículo 18', 'rd217 Artículo 16', 'd102 Artículo 14'], 3],
    ['Título de Bachiller con una materia suspensa', ['rd243 Artículo 22', 'd103 Artículo 16', 'o-bach Artículo 20'], 3],
    ['¿Cuándo prescribe una conducta contraria?', ['d327 Artículo 34'], 1],
    ['Funciones de la tutoría', ['d327 Artículo 91'], 1],
    ['Plazo del recurso de alzada', ['ley39 Artículo 122'], 1],
    ['Coordinador de bienestar y protección', ['lopivi Artículo 35'], 1],
    ['Compromisos educativos con las familias', ['o-convivencia Artículo 18'], 1],
    ['materias optativas de 4º de ESO', ['o-eso Artículo 6', 'd102 Artículo 10'], 4],
  ];
  for (const [q, esperados, n] of casos) {
    const r = busca(q).slice(0, n);
    for (const k of esperados) assert.ok(r.includes(k), `«${q}»: falta ${k} entre los ${n} primeros: ${r.join(' | ')}`);
  }
});
