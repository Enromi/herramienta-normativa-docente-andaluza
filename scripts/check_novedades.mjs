// Revisa los sumarios del BOE y del BOJA publicados desde la última revisión
// y anota en novedades.md las disposiciones que parecen educativas.
// El estado (último día/número revisado) se guarda en data/estado.json.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { get, normaliza } from './lib.mjs';

const CLAVES = /(educa|ensenanza|docente|profesorado|formacion profesional|bachillerato|secundaria|alumnado|escolar|centros? (docentes|educativos)|curricul|titulos? de tecnico|cursos? de especializacion)/;
const DESCARTA = /(universidad|universitari|nombramiento|cese |convenio|emplaza|recurso contencioso|guardia civil|militar|fuerzas armadas|anuncio|licitacion|contratos?|antidopaje|correccion de errores|centro de referencia nacional|patronato municipal)/;
const estado = existsSync('data/estado.json') ? JSON.parse(readFileSync('data/estado.json', 'utf8')) : {};
const hallazgos = [];
const fmt = d => d.toISOString().slice(0, 10).replace(/-/g, '');

// BOE: recorre el sumario JSON de cada día y recoge las entradas con identificador y título.
function recoge(nodo, depto, out) {
  if (Array.isArray(nodo)) return nodo.forEach(x => recoge(x, depto, out));
  if (!nodo || typeof nodo !== 'object') return;
  const esDepto = !nodo.identificador && nodo.nombre && ('epigrafe' in nodo || 'item' in nodo);
  const d = esDepto ? nodo.nombre : depto;
  if (nodo.identificador && nodo.titulo) {
    const html = typeof nodo.url_html === 'string' ? nodo.url_html : `https://www.boe.es/diario_boe/txt.php?id=${nodo.identificador}`;
    out.push({ id: nodo.identificador, titulo: nodo.titulo, depto: d || '', url: html });
  }
  for (const v of Object.values(nodo)) if (typeof v === 'object') recoge(v, d, out);
}

async function revisaBoe() {
  const hoy = new Date();
  const desde = estado.boe_ultimo ? new Date(`${estado.boe_ultimo.slice(0, 4)}-${estado.boe_ultimo.slice(4, 6)}-${estado.boe_ultimo.slice(6)}T12:00:00Z`) : new Date(hoy.getTime() - 7 * 864e5);
  for (let d = new Date(desde.getTime() + 864e5); d <= hoy; d = new Date(d.getTime() + 864e5)) {
    const r = await get(`https://www.boe.es/datosabiertos/api/boe/sumario/${fmt(d)}`, { accept: 'application/json' });
    if (r) {
      const items = [];
      recoge((await r.json()).data, '', items);
      for (const it of items) {
        const t = normaliza(`${it.depto} ${it.titulo}`);
        if (it.id.startsWith('BOE-A') && CLAVES.test(t) && !DESCARTA.test(normaliza(it.titulo))) hallazgos.push({ diario: 'BOE', fecha: fmt(d), ...it });
      }
    }
    estado.boe_ultimo = fmt(d);
  }
}

// BOJA: no hay API; se leen los índices de cada boletín ordinario a partir del último revisado.
async function revisaBoja() {
  const anioActual = new Date().getUTCFullYear();
  let { anio = anioActual, ultimo = 0 } = estado.boja || {};
  let fallosSeguidos = 0;
  for (let n = ultimo + 1, revisados = 0; revisados < 15 && fallosSeguidos < 2; n++, revisados++) {
    const url = `https://www.juntadeandalucia.es/boja/${anio}/${n}/`;
    const r = await get(url, { accept: 'text/html' });
    if (!r) {
      fallosSeguidos++;
      if (fallosSeguidos === 2 && anio < anioActual) { anio = anioActual; n = 0; ultimo = 0; fallosSeguidos = 0; }
      continue;
    }
    fallosSeguidos = 0;
    ultimo = n;
    // El índice puede listar las disposiciones o solo las secciones (s51.html…): en ese caso se abren.
    const paginas = [cheerio.load(await r.text())];
    const secciones = new Set();
    paginas[0]('a').each((_, a) => { const h = new URL(paginas[0](a).attr('href') || '', url).href; if (/\/boja\/\d{4}\/\d+\/s\d+(\.html)?$/.test(h)) secciones.add(h); });
    for (const s of secciones) {
      if (!/\/s5[1-4](\.html)?$/.test(s)) continue; // 1, 2.1, 2.2 y 3; se omiten los anuncios (4.x)
      const rs = await get(s, { accept: 'text/html' });
      if (rs) paginas.push(cheerio.load(await rs.text()));
    }
    // En el BOJA el título de cada disposición es texto plano; los enlaces dicen «Descargar PDF» u «Otros formatos».
    for (const $ of paginas) $('a').each((_, a) => {
      const href = new URL($(a).attr('href') || '', url).href;
      if (!/\/boja\/\d{4}\/\d+\/\d+(\.html)?$/.test(href)) return;
      let el = $(a).parent(), titulo = '';
      for (let k = 0; k < 4 && el.length; k++, el = el.parent()) {
        titulo = el.clone().find('a').remove().end().text().replace(/\s+/g, ' ').trim();
        if (titulo.length > 60) break;
      }
      if (titulo.length < 40 || titulo.length > 1200) return;
      const t = normaliza(titulo);
      if (CLAVES.test(t) && !DESCARTA.test(t)) hallazgos.push({ diario: 'BOJA', fecha: `${anio} núm. ${n}`, titulo: titulo.slice(0, 400), url: href });
    });
  }
  estado.boja = { anio, ultimo };
}

const errores = [];
for (const [nombre, fn] of [['BOE', revisaBoe], ['BOJA', revisaBoja]]) {
  try { await fn(); } catch (e) { errores.push(`${nombre}: ${e.message}`); }
}
writeFileSync('data/estado.json', JSON.stringify(estado, null, 1) + '\n');

const vistos = new Set();
const unicos = hallazgos.filter(h => !vistos.has(h.url) && vistos.add(h.url));
let md = '';
if (unicos.length) {
  md += `Disposiciones posiblemente educativas publicadas desde la última revisión (${unicos.length}).\n\n`;
  md += 'Revisa cada una y, si afecta a ESO, Bachillerato o FP, añádela a `data/normas.json`.\n\n';
  for (const h of unicos) md += `- **${h.diario} ${h.fecha}** · [${h.titulo}](${h.url})${h.depto ? ` · _${h.depto}_` : ''}\n`;
}
if (errores.length) md += `\n**Errores en la revisión:**\n${errores.map(e => `- ${e}`).join('\n')}\n`;
writeFileSync('novedades.md', md);
console.log(md || 'Sin novedades.');
