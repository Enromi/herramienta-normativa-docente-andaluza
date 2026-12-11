// Redacción VIGENTE de los reales decretos de los títulos de FP.
// Para cada título: comprueba que el real decreto enlazado es el suyo (si no, lo busca por su número y fecha en
// el BOE), lee su texto original y le aplica, por orden de publicación, todo lo que el análisis del BOE enumera
// después: actualizaciones del título, modificaciones generales (RD 497-500/2024…) y correcciones de errores
// (también las correcciones de las normas modificadoras). Deja constancia de qué cambió, quién lo cambió y
// cuál era la redacción original.
//   Salida: data/fp/vigente/<BOE-A-…>.json (un fichero por real decreto) e index.json (real decreto de cada título).
// Uso: node scripts/fp_vigente.mjs [id-de-título …]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { get } from './lib.mjs';
import { leeDiario, numeroRd, nombreCorto, modulosDe, articulosDe, articulosCitados, seccionesPara, paresCorreccion, aplicaPar, pistas, rdEsDelTitulo, nrm } from './fp_lib.mjs';
import { COMUNES } from './fetch_fp.mjs';

const DIR = 'data/fp/vigente';
const MESES = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12 };
const CACHE = new Map();
let descargas = 0, fallos = 0;

function doc(id) {
  if (!CACHE.has(id)) CACHE.set(id, (async () => {
    const r = await get(`https://www.boe.es/diario_boe/xml.php?id=${id}`, { accept: 'application/xml' });
    descargas++;
    if (!r) throw new Error(`el BOE no tiene ${id}`);
    return leeDiario(await r.text());
  })().catch(e => { fallos++; console.error(`  ✗ ${id}: ${e.message}`); return null; }));
  return CACHE.get(id);
}

// Identificador BOE de «Real Decreto 651/2017, de 23 de junio» a través de su dirección ELI.
const ELI = new Map();
async function idPorEli(texto) {
  const m = texto.match(/Real Decreto\s+(\d+)\/(\d{4}),?\s+de\s+(\d{1,2})\s+de\s+([a-záéíóú]+)/i);
  if (!m || !MESES[m[4].toLowerCase()]) return null;
  const url = `https://www.boe.es/eli/es/rd/${m[2]}/${String(MESES[m[4].toLowerCase()]).padStart(2, '0')}/${m[3].padStart(2, '0')}/${m[1]}/dof/spa/xml`;
  if (!ELI.has(url)) ELI.set(url, get(url, { accept: 'application/xml' }).then(async r => r ? ((await r.text()).match(/<identificador>(BOE-A-\d{4}-\d+)<\/identificador>/) || [])[1] || null : null).catch(() => null));
  return ELI.get(url);
}

// Real decreto que establece el título. TodoFP enlaza a veces una corrección, el RD que lo modifica o el de otro título.
async function baseDe(t) {
  const prueba = async (id, via) => {
    let d = id && await doc(id);
    if (!d) return null;
    // «Real Decreto 1126/2010, … por el que se modifica el Real Decreto 1631/2009 …»: el título lo establece el modificado.
    if (/^por el que se modific/i.test(d.titulo.replace(/^Real Decreto [^,]+, de [^,]+, /, '')) || /^Correcci[óo]n de errores/i.test(d.titulo)) {
      const ant = d.anteriores.find(a => /^(270|201|203)$/.test(a.codigo));
      if (ant) { const d2 = await doc(ant.id); if (d2) { d = d2; via += ` (el enlazado ${id} modifica o corrige este)`; } }
    }
    return rdEsDelTitulo(d.titulo, t.nombre) ? { base: d.id, via } : null;
  };
  const r = await prueba(t.rd_boe, 'enlace de TodoFP');
  if (r) return r;
  for (const n of t.normativa.filter(n => n.tipo === 'rd')) {
    const id = await idPorEli(n.texto);
    const r2 = id && await prueba(id, `número y fecha del real decreto («${n.texto}»)`);
    if (r2) return { ...r2, corregido_de: t.rd_boe };
  }
  return t.rd_boe ? { base: t.rd_boe, via: 'enlace de TodoFP', aviso: 'No se ha podido comprobar que este real decreto sea el del título.' } : null;
}

const tipoDe = p => p.codigo === '440' ? 'desarrollo' : /^20[1-3]$/.test(p.codigo) || /correcci/i.test(p.palabra) ? 'correccion'
  : p.codigo === '210' ? 'deroga' : /^47\d$/.test(p.codigo) ? 'anula' : /^(270|407|406|235|231)$/.test(p.codigo) || /modifica|añade|sustituye|suprime|amplía/i.test(p.palabra) ? 'modifica' : 'otro';
const corta = (s, n) => (s.length > n ? s.slice(0, n) + ' […]' : s);
const lineas = ps => ps.map(p => p.t).join('\n');

async function vigente(id, { soloModulos = false } = {}) {
  const d = await doc(id);
  if (!d) return null;
  const num = numeroRd(d.titulo);
  const arts = soloModulos ? [] : articulosDe(d.ps).map(a => ({ ...a }));
  const mods = Object.fromEntries(Object.entries(modulosDe(d.ps)).map(([c, m]) => [c, { ...m }]));
  const orig = { a: Object.fromEntries(arts.map(a => [a.num || a.ref, a.texto])), m: Object.fromEntries(Object.entries(mods).map(([c, m]) => [c, m.texto])) };
  const cambio = (obj, c) => { (obj.cambios ||= []).push(c); };
  // Textos indexados para las correcciones: «m:0483», «a:5».
  const textos = () => ({ ...Object.fromEntries(Object.entries(mods).map(([c, m]) => [`m:${c}`, m.texto])), ...Object.fromEntries(arts.filter(a => a.num).map(a => [`a:${a.num}`, a.texto])) });
  const vuelca = tx => { for (const [k, v] of Object.entries(tx)) { if (k.startsWith('m:')) mods[k.slice(2)].texto = v; else { const a = arts.find(x => x.num === k.slice(2)); if (a) a.texto = v; } } };
  const objeto = k => (k.startsWith('m:') ? mods[k.slice(2)] : arts.find(x => x.num === k.slice(2)));

  async function corrige(C, entrada, { estricta }) {
    const pares = paresCorreccion(lineas(C.ps));
    const nombraEste = num && (new RegExp(num.replace('/', '\\/')).test(C.titulo));
    for (const par of pares) {
      const tx = textos();
      const pref = pistas(par.contexto, mods);
      const k = aplicaPar(tx, par, pref);
      if (k) {
        vuelca({ [k]: tx[k] });
        cambio(objeto(k), { id: C.id, norma: nombreCorto(C.titulo), fecha: C.fecha, tipo: 'corrige', dice: corta(par.dice, 600), debe: corta(par.debe, 600) });
        (entrada.aplicado ||= { arts: [], mods: [], correcciones: 0 }).correcciones++;
        (k.startsWith('m:') ? entrada.aplicado.mods : entrada.aplicado.arts).push(k.slice(2));
      } else if (!estricta || nombraEste || (num && par.contexto.includes(num))) {
        (entrada.pendientes ||= []).push({ contexto: corta(par.contexto, 400), dice: corta(par.dice, 1500), debe: corta(par.debe, 1500) });
      }
    }
    if (!pares.length && (!estricta || nombraEste)) entrada.texto = corta(lineas(C.ps), 6000);
  }

  const vistos = new Set();
  const posts = d.posteriores.filter(p => p.id && !vistos.has(p.id + p.codigo) && vistos.add(p.id + p.codigo));
  const docs = await Promise.all(posts.map(p => doc(p.id)));
  const lista = posts.map((p, i) => ({ p, P: docs[i] })).sort((a, b) => (a.P?.fecha || '9').localeCompare(b.P?.fecha || '9'));
  const historial = [];
  for (const { p, P } of lista) {
    const tipo = tipoDe(p);
    const e = { id: p.id, tipo, palabra: p.palabra, rel: p.texto, norma: P ? nombreCorto(P.titulo) : p.id, titulo: P?.titulo || '', fecha: P?.fecha || null, diario: P?.diario || 'BOE' };
    historial.push(e);
    if (!P) continue;
    if (tipo === 'correccion') { await corrige(P, e, { estricta: false }); continue; }
    if (tipo === 'modifica' && num) {
      const sec = seccionesPara(P, num);
      e.modo = sec.modo;
      if (sec.modo === 'A' || sec.modo === 'C') {
        for (const a of articulosCitados(sec.ps)) {
          if (soloModulos) break;
          const x = arts.find(y => y.num === a.num);
          const c = { id: P.id, norma: e.norma, fecha: P.fecha, tipo: x ? 'sustituye' : 'añade' };
          if (x) { if (nrm(x.texto) === nrm(a.texto)) continue; x.titulo = a.titulo || x.titulo; x.texto = a.texto; cambio(x, c); }
          else { const n = { ref: a.ref, num: a.num, titulo: a.titulo, texto: a.texto }; cambio(n, c); arts.push(n); }
          (e.aplicado ||= { arts: [], mods: [], correcciones: 0 }).arts.push(a.num);
        }
        // Si la norma solo modifica este real decreto, los módulos nuevos pueden venir en su propio anexo.
        const unico = sec.modo === 'C' || (new RegExp(`Real Decreto\\s+${num.replace('/', '\\/')}\\b`).test(P.titulo) && (P.titulo.match(/Real Decreto\s+\d+\/\d{4}/g) || []).length <= 2);
        const nuevos = { ...(unico && sec.modo === 'A' ? modulosDe(P.ps) : {}), ...modulosDe(sec.ps, { todo: true }) };
        for (const [c, m] of Object.entries(nuevos)) {
          const x = mods[c];
          const ch = { id: P.id, norma: e.norma, fecha: P.fecha, tipo: x ? 'sustituye' : 'añade' };
          if (x) { if (nrm(x.texto) === nrm(m.texto)) continue; if (m.nombre !== x.nombre) x.nombre_anterior = x.nombre; x.nombre = m.nombre; x.texto = m.texto; cambio(x, ch); }
          else { mods[c] = { nombre: m.nombre, texto: m.texto }; cambio(mods[c], ch); }
          (e.aplicado ||= { arts: [], mods: [], correcciones: 0 }).mods.push(c);
        }
        // «… donde dice: «0444. Inglés», debe decir: «0156. Inglés»» dentro de la propia modificación.
        for (const par of paresCorreccion(lineas(sec.ps))) {
          const tx = textos();
          const k = aplicaPar(tx, par, pistas(par.contexto, mods));
          if (!k) continue;
          vuelca({ [k]: tx[k] });
          cambio(objeto(k), { id: P.id, norma: e.norma, fecha: P.fecha, tipo: 'corrige', dice: corta(par.dice, 600), debe: corta(par.debe, 600) });
          (e.aplicado ||= { arts: [], mods: [], correcciones: 0 }).correcciones++;
        }
        // Lo que no se ha podido incorporar (apartados sueltos, tablas de anexos…) se enseña como texto.
        const resto = sec.ps.filter(q => !q.bq || q.tabla);
        if (!e.aplicado || resto.some(q => /apartado|párrafo|se suprime|se añade|se incluye|anexo (II|III|IV|V)/i.test(q.t))) e.texto = corta(lineas(sec.ps.filter(q => !(e.aplicado && q.bq && !q.tabla))), 12000);
      } else if (sec.modo === 'B') {
        e.texto = corta(lineas(sec.ps), 20000);
        e.grupo = sec.grupo;
      }
      if (sec.anexo.length) e.anexo = corta(lineas(sec.anexo), 8000);
      // Correcciones de errores de la propia norma modificadora y normas que la cambian después.
      for (const q of P.posteriores) {
        if (/^20[1-3]$/.test(q.codigo)) {
          const C = await doc(q.id);
          const ec = { id: q.id, tipo: 'correccion', palabra: q.palabra, rel: q.texto, norma: C ? nombreCorto(C.titulo) : q.id, titulo: C?.titulo || '', fecha: C?.fecha || null, diario: C?.diario || 'BOE', de: P.id };
          if (C) await corrige(C, ec, { estricta: true });
          historial.push(ec);
        } else if (q.codigo !== '440') (e.relacionadas ||= []).push({ id: q.id, palabra: q.palabra, rel: q.texto });
      }
    }
  }
  // Redacción original de lo que ha cambiado, para poder compararla.
  for (const a of arts) if (a.cambios && orig.a[a.num || a.ref] !== undefined && orig.a[a.num || a.ref] !== a.texto) a.original = orig.a[a.num || a.ref];
  for (const [c, m] of Object.entries(mods)) if (m.cambios && orig.m[c] !== undefined && orig.m[c] !== m.texto) m.original = orig.m[c];
  return { id, titulo: d.titulo, num, fecha: d.fecha, url: `https://www.boe.es/buscar/doc.php?id=${id}`, derogado: d.derogado, articulos: arts, modulos: mods, historial };
}

async function main() {
  const solo = process.argv.slice(2);
  const titulos = JSON.parse(readFileSync('data/fp/titulos.json', 'utf8')).filter(t => !solo.length || solo.includes(t.id));
  mkdirSync(DIR, { recursive: true });
  const idxF = `${DIR}/index.json`;
  const index = existsSync(idxF) ? JSON.parse(readFileSync(idxF, 'utf8')) : { titulos: {} };
  // 1. Real decreto de cada título (de 6 en 6 para no saturar el BOE).
  for (let i = 0; i < titulos.length; i += 6) {
    await Promise.all(titulos.slice(i, i + 6).map(async t => {
      const b = await baseDe(t);
      if (b) index.titulos[t.id] = b; else delete index.titulos[t.id];
      if (b?.corregido_de) console.log(`↺ ${t.id}: ${b.corregido_de} → ${b.base}`);
      if (b?.aviso) console.log(`? ${t.id}: ${b.aviso}`);
    }));
  }
  // 2. Redacción vigente de cada real decreto.
  const bases = [...new Set(Object.values(index.titulos).map(b => b.base))].filter(id => !solo.length || titulos.some(t => index.titulos[t.id]?.base === id));
  const todos = solo.length ? bases : [...new Set([...COMUNES, ...bases])];
  let conCambios = 0, mods = 0, modsCambiados = 0, correcciones = 0, pendientes = 0;
  for (let i = 0; i < todos.length; i += 4) {
    await Promise.all(todos.slice(i, i + 4).map(async id => {
      const v = await vigente(id, { soloModulos: COMUNES.includes(id) && !bases.includes(id) });
      if (!v) return;
      const cm = Object.values(v.modulos).filter(m => m.cambios).length + v.articulos.filter(a => a.cambios).length;
      if (cm) conCambios++;
      mods += Object.keys(v.modulos).length; modsCambiados += Object.values(v.modulos).filter(m => m.cambios).length;
      correcciones += v.historial.reduce((s, h) => s + (h.aplicado?.correcciones || 0), 0);
      pendientes += v.historial.reduce((s, h) => s + (h.pendientes?.length || 0), 0);
      writeFileSync(`${DIR}/${id}.json`, JSON.stringify(v, null, 1));
      console.log(`✓ ${id} ${v.num || ''}: ${v.historial.length} normas posteriores, ${cm} partes con cambios aplicados`);
    }));
  }
  index.generado = new Date().toISOString().slice(0, 10);
  writeFileSync(idxF, JSON.stringify(index, null, 1));
  console.log(`${todos.length} reales decretos (${conCambios} con cambios aplicados). Módulos: ${mods}, ${modsCambiados} con redacción modificada o corregida. Correcciones aplicadas: ${correcciones}; sin aplicar (se enseñan como texto): ${pendientes}. Descargas: ${descargas}, fallos: ${fallos}.`);
  if (fallos > Math.max(5, descargas * 0.2)) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) main();
