// Descarga el texto literal de cada norma del catálogo (data/normas.json)
// y lo guarda troceado por artículos en data/textos/<id>.json.
//   BOE: API de datos abiertos de legislación consolidada (texto vigente actualizado).
//   BOJA: disposición en HTML o PDF original (el BOJA no publica texto consolidado por API).
// Uso: node scripts/fetch_textos.mjs [id ...]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { get, limpia, pdfATexto, quitaRuidoBoja, troceaArticulos, normaliza, depura, normaDeNota, extraeRedaccion } from './lib.mjs';

const API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/';
const normas = JSON.parse(readFileSync('data/normas.json', 'utf8'));
const CAMBIOS = existsSync('data/modificaciones.json') ? JSON.parse(readFileSync('data/modificaciones.json', 'utf8')).cambios : [];
const solo = process.argv.slice(2);
mkdirSync('data/textos', { recursive: true });

const iso = f => f && /^\d{8}$/.test(f) ? `${f.slice(0, 4)}-${f.slice(4, 6)}-${f.slice(6)}` : null;

// Historial de la norma según el análisis del BOE: qué normas posteriores la modifican, derogan o añaden artículos.
async function historialBoe(id) {
  const r = await get(`${API}${id}/analisis`, { accept: 'application/xml' });
  if (!r) return [];
  const $ = cheerio.load(await r.text(), { xmlMode: true });
  const out = [];
  $('posteriores posterior').each((_, e) => {
    const $e = $(e);
    const rel = limpia($e.find('relacion').first().text());
    const texto = limpia($e.find('texto').first().text());
    if (!/modifica|deroga|añade|suprime|redacci|anula|declara|prorroga|suspende|desarrolla/i.test(rel)) return;
    out.push({ relacion: rel, texto, id: limpia($e.find('id_norma').first().text()) || null });
  });
  return out;
}

async function boe(n) {
  const id = n.fuente.id;
  const meta = await (await get(`${API}${id}/metadatos`, { accept: 'application/xml' })).text();
  const $m = cheerio.load(meta, { xmlMode: true });
  const actualizado = $m('fecha_actualizacion').first().text() || null;
  const tituloBoe = limpia($m('titulo').first().text());
  if (n.fuente.debe_contener && !normaliza(tituloBoe).includes(normaliza(n.fuente.debe_contener))) throw new Error(`el BOE ${id} es «${tituloBoe.slice(0, 120)}»`);
  const xml = await (await get(`${API}${id}/texto`, { accept: 'application/xml' })).text();
  const $ = cheerio.load(xml, { xmlMode: true });
  const articulos = [];
  $('bloque').each((_, b) => {
    const $b = $(b);
    const tipo = $b.attr('tipo');
    if (tipo !== 'precepto') return;
    const versiones = $b.children('version').toArray().map(x => $(x));
    // Versión en vigor hoy: la última cuya fecha de vigencia ya ha llegado. Las posteriores (reformas con
    // efectos futuros) se guardan aparte para avisar de que el texto va a cambiar.
    const hoy8 = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    let iv = versiones.length - 1;
    while (iv > 0 && (versiones[iv].attr('fecha_vigencia') || '') > hoy8) iv--;
    const lee = v => {
      const ps = v.find('p').toArray().map(p => ({ c: $(p).attr('class') || '', t: limpia($(p).text()) })).filter(p => p.t);
      const cab = ps.length && ps[0].c.includes('articulo') ? ps.shift().t : null;
      return { cab, texto: ps.filter(p => !/nota_pie/.test(p.c)).map(p => p.t).join('\n'), notas: ps.filter(p => /nota_pie/.test(p.c)).map(p => p.t) };
    };
    const quien = (v, notas) => {
      const por = v.attr('id_norma');
      if (!por || por === id) return null;
      const nota = notas.find(t => t.includes(por)) || notas.find(t => /modifica|redacci|añade|suprime|deroga|inconstitucional|nul/i.test(t)) || '';
      return { id: por, norma: normaDeNota(nota), desde: iso(v.attr('fecha_vigencia')), nota: nota.slice(0, 400) };
    };
    const v = versiones[iv];
    const act = lee(v);
    const fin = versiones[versiones.length - 1];
    const titulo = $b.attr('titulo') || '';
    const cab = act.cab || lee(fin).cab || titulo;
    if (!act.texto && !cab) return;
    const texto = act.texto, notas = act.notas;
    const m = cab.match(/^(Artículo\s+(?:\d+|único)(?:\s*(?:bis|ter|quater|quinquies|sexies))?|Disposición\s+(?:adicional|transitoria|derogatoria|final)\s+[^.]{1,40}?)\.\s*(.*)$/i);
    const a = {
      ref: m ? m[1].replace(/\.$/, '') : titulo,
      titulo: m ? m[2].replace(/\.$/, '') : '',
      texto,
      url: `https://www.boe.es/buscar/act.php?id=${id}#${$b.attr('id')}`,
      vigencia: v.attr('fecha_vigencia') || null,
    };
    // Si la versión vigente la introdujo otra norma, el artículo está modificado: se guarda quién y desde cuándo.
    const q = quien(v, notas);
    if (q) a.mod = { ...q, versiones: versiones.length };
    if (iv < versiones.length - 1) {
      const f = lee(fin);
      a.futuro = { ...(quien(fin, f.notas) || { desde: iso(fin.attr('fecha_vigencia')) }), texto: f.texto };
    }
    if (/^\(?\s*(derogad|suprimid|sin contenido|anulad)/i.test(texto)) a.derogado = true;
    articulos.push(a);
  });
  let historial = [];
  try { historial = await historialBoe(id); } catch (e) { console.error(`  ${n.id}: sin análisis (${e.message})`); }
  return { actualizado, consolidado: true, historial, articulos: depura(articulos) };
}

// Disposiciones del BOE que la API de legislación consolidada no recoge: sobre todo los reales decretos
// «modificadores» (como los RD 497 a 500/2024, que adaptan los títulos de FP a la LO 3/2022), cuyo contenido
// el BOE integra en el texto consolidado de cada norma modificada y no publica consolidados por separado.
// Se lee el texto ORIGINAL del diario (xml.php) y su análisis (normas que lo modifican o corrigen después).
async function boeDiario(n) {
  const id = n.fuente.id;
  const r = await get(`https://www.boe.es/diario_boe/xml.php?id=${id}`, { accept: 'application/xml' });
  if (!r) throw new Error(`el BOE no tiene la disposición ${id}`);
  const $ = cheerio.load(await r.text(), { xmlMode: true });
  const tituloBoe = limpia($('metadatos titulo').first().text());
  if (n.fuente.debe_contener && !normaliza(tituloBoe).includes(normaliza(n.fuente.debe_contener))) throw new Error(`el BOE ${id} es «${tituloBoe.slice(0, 120)}»`);
  const url = `https://www.boe.es/diario_boe/txt.php?id=${id}`;
  const articulos = [];
  let actual = null;
  // El análisis también tiene elementos <texto> (dentro de las referencias): el cuerpo es el que tiene párrafos.
  const cuerpo = $('texto').filter((_, e) => $(e).children('p').length > 0).first();
  for (const p of cuerpo.children('p').toArray()) {
    const c = $(p).attr('class') || '';
    const t = limpia($(p).text());
    if (!t) continue;
    if (/anexo_num|firma/.test(c) && !n.fuente.anexos) break; // los anexos son tablas y currículos; se enlazan
    if (c === 'articulo') {
      if (actual) articulos.push(actual);
      const m = t.match(/^((?:Artículo|Disposición\s+(?:adicional|transitoria|derogatoria|final))\s+[^.]{1,40}?)\.\s*(.*)$/i);
      actual = { ref: m ? m[1] : t.replace(/\.$/, ''), titulo: m ? m[2].replace(/\.$/, '') : '', texto: '', url };
    } else if (actual) actual.texto += (actual.texto ? '\n' : '') + t;
  }
  if (actual) articulos.push(actual);
  const historial = [];
  $('analisis referencias posteriores posterior').each((_, e) => {
    const rel = limpia($(e).find('palabra').first().text());
    const texto = limpia($(e).find('texto').first().text());
    historial.push({ relacion: rel || 'Afectada por', texto, id: $(e).attr('referencia') || null });
  });
  return { actualizado: null, consolidado: false, fuente_url: url, historial, articulos: depura(articulos) };
}

// Comprueba que el documento es la norma buscada mirando su TÍTULO (la primera línea que empieza
// por Decreto, Orden, Ley…), no cualquier mención: una orden de desarrollo cita su decreto en el preámbulo.
function compruebaTitulo(texto, n) {
  const debe = n.fuente.debe_contener;
  if (!debe) return true;
  const lineas = texto.split('\n').map(l => l.trim()).filter(Boolean);
  const i = lineas.findIndex(l => /^(DECRETO|Decreto|ORDEN|Orden|LEY|Ley|RESOLUCIÓN|Resolución|INSTRUCCI|Instrucci)/.test(l));
  // Instrucciones y circulares (secciones: true) suelen llevar antes membretes y sellos de firma: basta con que
  // el título aparezca en las primeras líneas.
  if (n.fuente.secciones && normaliza(lineas.slice(0, 40).join(' ')).includes(normaliza(debe))) return true;
  if (i < 0) return false;
  return normaliza(lineas.slice(i, i + 4).join(' ')).includes(normaliza(debe));
}

async function bojaPdf(n) {
  const motivos = [];
  for (const url of n.fuente.candidatos) {
    let texto;
    try {
      // Un candidato sin http es una copia guardada en el repositorio (data/fuentes/…), para documentos cuyo servidor
      // no responde a GitHub: un PDF, o un .txt con el texto ya extraído del PDF original (que se enlaza en «origen»).
      if (/\.txt$/.test(url)) texto = readFileSync(url, 'utf8');
      else {
        let buf;
        if (!/^https?:/.test(url)) buf = readFileSync(url);
        else {
          const r = await get(url, { accept: 'application/pdf', intentos: 2 });
          if (!r) { motivos.push(`${url}: 404`); continue; }
          buf = Buffer.from(await r.arrayBuffer());
        }
        texto = quitaRuidoBoja(pdfATexto(buf, { columnas: !!n.fuente.columnas }));
      }
    } catch (e) { motivos.push(`${url}: ${e.message.slice(0, 220)}`); continue; } // candidato inexistente o que no es un PDF
    if (!compruebaTitulo(texto, n)) {
      motivos.push(`${url}: empieza por «${texto.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 3).join(' | ').slice(0, 160)}»`);
      continue;
    }
    const publico = /^https?:/.test(url) ? url : (n.fuente.origen || url);
    const articulos = troceaArticulos(texto, { anexos: !!n.fuente.anexos, secciones: !!n.fuente.secciones, subapartados: !!n.fuente.subapartados }).map(a => ({ ...a, url: publico }));
    return { actualizado: null, consolidado: false, fuente_url: publico, articulos };
  }
  // Con varios candidatos (boletines antiguos por páginas) lo normal es que casi todos fallen: solo se detalla si son pocos.
  throw new Error(`Ningún PDF candidato contiene «${n.fuente.debe_contener}»${motivos.length <= 2 ? ` (${motivos.join('; ')})` : ''}`);
}

async function bojaHtml(n) {
  const r = await get(n.fuente.url, { accept: 'text/html' });
  if (!r) throw new Error('Página no encontrada');
  const $ = cheerio.load(await r.text());
  $('script,style,nav,header,footer,noscript').remove();
  const raiz = $('main').length ? $('main') : $('body');
  raiz.find('br').replaceWith('\n');
  raiz.find('p,div,h1,h2,h3,h4,li').each((_, e) => { $(e).append('\n'); });
  const texto = raiz.text();
  if (!compruebaTitulo(texto, n)) throw new Error(`La página no contiene «${n.fuente.debe_contener}»`);
  const articulos = troceaArticulos(texto, { anexos: !!n.fuente.anexos, secciones: !!n.fuente.secciones, subapartados: !!n.fuente.subapartados }).map(a => ({ ...a, url: n.fuente.url }));
  return { actualizado: null, consolidado: false, fuente_url: n.fuente.url, articulos };
}

// Descarga el texto de una disposición del BOJA a partir de su página o PDF. Si la página es un índice
// (sección del boletín), busca el enlace cuyo bloque contiene el título indicado.
async function textoDisposicion(url, debe) {
  const r = await get(url, { accept: '*/*' });
  if (!r) throw new Error(`no se pudo abrir ${url}`);
  const tipo = r.headers.get('content-type') || '';
  if (/pdf/.test(tipo) || /\.pdf$/i.test(url)) return { texto: quitaRuidoBoja(pdfATexto(Buffer.from(await r.arrayBuffer()))), url };
  const $ = cheerio.load(await r.text());
  const nd = normaliza(debe);
  let destino = null;
  $('a').each((_, a) => {
    if (destino) return;
    const href = new URL($(a).attr('href') || '', url).href;
    if (!/\.pdf$|\/boja\/\d{4}\/\d+\/\d+(\.html)?$/i.test(href) || href === url) return;
    let el = $(a).parent();
    for (let k = 0; k < 4 && el.length; k++, el = el.parent()) {
      const t = normaliza(el.text().replace(/\s+/g, ' '));
      if (t.length > 2000) break;
      if (t.includes(nd)) { destino = href; return; }
    }
  });
  if (destino) return textoDisposicion(destino, debe);
  $('script,style,nav,header,footer,noscript').remove();
  $('br').replaceWith('\n'); $('p,div,h1,h2,h3,h4,li').each((_, e) => { $(e).append('\n'); });
  return { texto: $('body').text(), url };
}

// Texto entre el primer epígrafe que casa con tramo[0] y el siguiente que casa con tramo[1] (tolerante a saltos de línea).
function recorta(texto, [desde, hasta]) {
  const re = s => new RegExp(s.trim().split(/\s+/).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'), 'i');
  const i = texto.search(re(desde));
  if (i < 0) return null;
  const resto = texto.slice(i + 1);
  const j = hasta ? resto.search(re(hasta)) : -1;
  return texto.slice(i, j < 0 ? undefined : i + 1 + j);
}

async function redacciones(n) {
  const out = [];
  for (const c of CAMBIOS.filter(c => c.norma === n.id && c.enlace && c.debe_contener && c.arts?.length && !['correccion', 'deroga'].includes(c.tipo))) {
    try {
      const { texto: completo, url } = await textoDisposicion(c.enlace, c.debe_contener);
      // Una disposición que modifica varias normas (p. ej. el Decreto 483/2026) repite números de artículo:
      // «tramo» acota la parte que modifica esta norma (desde su epígrafe hasta el siguiente).
      const texto = c.tramo ? recorta(completo, c.tramo) : completo;
      if (c.tramo && !texto) console.error(`  ${n.id}: ${c.por}: no se encontró el tramo «${c.tramo[0]}»`);
      for (const ref of c.arts) {
        const nuevo = texto ? extraeRedaccion(texto, ref) : null;
        out.push({ por: c.por, ref, texto: nuevo, url });
        console.log(`  ${n.id}: ${ref} según ${c.por}: ${nuevo ? `${nuevo.length} caracteres de nueva redacción` : 'no se encontró la nueva redacción'}`);
      }
    } catch (e) { console.error(`  ${n.id}: ${c.por}: ${e.message}`); }
  }
  return out;
}

const hoy = new Date().toISOString().slice(0, 10);
let fallos = 0;
for (const n of normas) {
  if (solo.length && !solo.includes(n.id)) continue;
  const f = n.fuente || {};
  const fn = { boe, boe_diario: boeDiario, boja_pdf: bojaPdf, boja_html: bojaHtml }[f.tipo];
  if (!fn) { console.log(`· ${n.id}: sin fuente descargable (${f.tipo})`); continue; }
  try {
    const r = await fn(n);
    if (!r.consolidado) r.redacciones = await redacciones(n);
    if (r.articulos.length < 3) throw new Error(`solo ${r.articulos.length} artículos detectados`);
    const destino = `data/textos/${n.id}.json`;
    const previo = existsSync(destino) ? JSON.parse(readFileSync(destino, 'utf8')) : null;
    const cambiado = !previo || JSON.stringify([previo.articulos, previo.historial, previo.redacciones]) !== JSON.stringify([r.articulos, r.historial, r.redacciones]);
    writeFileSync(destino, JSON.stringify({ id: n.id, obtenido: cambiado ? hoy : previo.obtenido, ...r }, null, 1));
    console.log(`✓ ${n.id}: ${r.articulos.length} artículos${cambiado ? ' (cambios)' : ''}`);
  } catch (e) {
    fallos++;
    console.error(`✗ ${n.id}: ${e.message}`);
  }
}
if (fallos) { console.error(`${fallos} normas con errores`); process.exitCode = 1; }
