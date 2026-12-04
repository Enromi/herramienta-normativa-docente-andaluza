// Descarga el texto literal de cada norma del catálogo (data/normas.json)
// y lo guarda troceado por artículos en data/textos/<id>.json.
//   BOE: API de datos abiertos de legislación consolidada (texto vigente actualizado).
//   BOJA: disposición en HTML o PDF original (el BOJA no publica texto consolidado por API).
// Uso: node scripts/fetch_textos.mjs [id ...]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { get, limpia, pdfATexto, quitaRuidoBoja, troceaArticulos, normaliza, depura } from './lib.mjs';

const API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/';
const normas = JSON.parse(readFileSync('data/normas.json', 'utf8'));
const solo = process.argv.slice(2);
mkdirSync('data/textos', { recursive: true });

async function boe(n) {
  const id = n.fuente.id;
  const meta = await (await get(`${API}${id}/metadatos`, { accept: 'application/xml' })).text();
  const $m = cheerio.load(meta, { xmlMode: true });
  const actualizado = $m('fecha_actualizacion').first().text() || null;
  const xml = await (await get(`${API}${id}/texto`, { accept: 'application/xml' })).text();
  const $ = cheerio.load(xml, { xmlMode: true });
  const articulos = [];
  $('bloque').each((_, b) => {
    const $b = $(b);
    const tipo = $b.attr('tipo');
    if (tipo !== 'precepto') return;
    const v = $b.children('version').last();
    const ps = v.find('p').toArray().map(p => ({ c: $(p).attr('class') || '', t: limpia($(p).text()) })).filter(p => p.t);
    if (!ps.length) return;
    const titulo = $b.attr('titulo') || '';
    const cab = ps[0].c.includes('articulo') ? ps.shift().t : titulo;
    const texto = ps.filter(p => !/nota_pie/.test(p.c)).map(p => p.t).join('\n');
    const m = cab.match(/^(Artículo\s+(?:\d+|único)(?:\s*(?:bis|ter|quater|quinquies|sexies))?|Disposición\s+(?:adicional|transitoria|derogatoria|final)\s+[^.]{1,40}?)\.\s*(.*)$/i);
    articulos.push({
      ref: m ? m[1].replace(/\.$/, '') : titulo,
      titulo: m ? m[2].replace(/\.$/, '') : '',
      texto,
      url: `https://www.boe.es/buscar/act.php?id=${id}#${$b.attr('id')}`,
      vigencia: v.attr('fecha_vigencia') || null,
    });
  });
  return { actualizado, consolidado: true, articulos: depura(articulos) };
}

// Comprueba que el documento es la norma buscada mirando su TÍTULO (la primera línea que empieza
// por Decreto, Orden, Ley…), no cualquier mención: una orden de desarrollo cita su decreto en el preámbulo.
function compruebaTitulo(texto, n) {
  const debe = n.fuente.debe_contener;
  if (!debe) return true;
  const lineas = texto.split('\n').map(l => l.trim()).filter(Boolean);
  const i = lineas.findIndex(l => /^(DECRETO|Decreto|ORDEN|Orden|LEY|Ley|RESOLUCIÓN|Resolución|INSTRUCCI|Instrucci)/.test(l));
  if (i < 0) return false;
  return normaliza(lineas.slice(i, i + 4).join(' ')).includes(normaliza(debe));
}

async function bojaPdf(n) {
  for (const url of n.fuente.candidatos) {
    const r = await get(url, { accept: 'application/pdf' });
    if (!r) continue;
    const texto = quitaRuidoBoja(pdfATexto(Buffer.from(await r.arrayBuffer())));
    if (!compruebaTitulo(texto, n)) continue;
    const articulos = troceaArticulos(texto).map(a => ({ ...a, url }));
    return { actualizado: null, consolidado: false, fuente_url: url, articulos };
  }
  throw new Error(`Ningún PDF candidato contiene «${n.fuente.debe_contener}»`);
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
  const articulos = troceaArticulos(texto).map(a => ({ ...a, url: n.fuente.url }));
  return { actualizado: null, consolidado: false, fuente_url: n.fuente.url, articulos };
}

const hoy = new Date().toISOString().slice(0, 10);
let fallos = 0;
for (const n of normas) {
  if (solo.length && !solo.includes(n.id)) continue;
  const f = n.fuente || {};
  const fn = { boe, boja_pdf: bojaPdf, boja_html: bojaHtml }[f.tipo];
  if (!fn) { console.log(`· ${n.id}: sin fuente descargable (${f.tipo})`); continue; }
  try {
    const r = await fn(n);
    if (r.articulos.length < 3) throw new Error(`solo ${r.articulos.length} artículos detectados`);
    const destino = `data/textos/${n.id}.json`;
    const previo = existsSync(destino) ? JSON.parse(readFileSync(destino, 'utf8')) : null;
    const cambiado = !previo || JSON.stringify(previo.articulos) !== JSON.stringify(r.articulos);
    writeFileSync(destino, JSON.stringify({ id: n.id, obtenido: cambiado ? hoy : previo.obtenido, ...r }, null, 1));
    console.log(`✓ ${n.id}: ${r.articulos.length} artículos${cambiado ? ' (cambios)' : ''}`);
  } catch (e) {
    fallos++;
    console.error(`✗ ${n.id}: ${e.message}`);
  }
}
if (fallos) { console.error(`${fallos} normas con errores`); process.exitCode = 1; }
