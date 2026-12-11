// Utilidades compartidas: descarga con reintentos, limpieza de texto y troceado en artículos.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as cheerio from 'cheerio';

const UA = 'normativa-docente/1.0 (herramienta educativa sin animo de lucro)';

export async function get(url, { accept = '*/*', intentos = 4 } = {}) {
  let ultimo;
  for (let i = 0; i < intentos; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`HTTP ${r.status} en ${url}`);
      return r;
    } catch (e) {
      ultimo = e;
      await new Promise(res => setTimeout(res, 1500 * 2 ** i));
    }
  }
  // fetch (undici) falla con algunos servidores (p. ej. blogsaverroes): IPv6 sin ruta, cadena TLS incompleta...
  // Último intento con curl forzando IPv4, que además dice el motivo exacto si también falla.
  if (!/^HTTP \d/.test(ultimo?.message || '')) {
    try {
      const buf = execFileSync('curl', ['-sSL', '--ipv4', '--fail', '--max-time', '90', '-A', UA, url], { maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
      return new Response(buf, { status: 200 });
    } catch (e) {
      const causa = ultimo?.cause?.code || ultimo?.cause?.message || '';
      const curl = (e.stderr?.toString() || '').trim().slice(0, 120);
      throw new Error(`${ultimo?.message || 'fallo de red'}${causa ? ` [${causa}]` : ''}; curl: ${curl}`);
    }
  }
  throw ultimo;
}

export const limpia = s => s.replace(/ /g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();

// Convierte un PDF del BOJA en texto plano con pdftotext (poppler-utils).
// -layout es necesario: sin él, pdftotext desordena párrafos de la misma página.
// Los BOJA antiguos (hasta 2012, aprox.) van a dos columnas: ahí -layout pone las columnas lado a lado y mezcla
// las líneas, así que se usa el modo normal, que lee columna a columna (columnas: true en la fuente).
export function pdfATexto(buffer, { columnas = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'boja-'));
  try {
    const f = join(dir, 'd.pdf');
    writeFileSync(f, buffer);
    return execFileSync('pdftotext', ['-enc', 'UTF-8', ...(columnas ? [] : ['-layout']), f, '-'], { maxBuffer: 256 * 1024 * 1024 }).toString('utf8');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Quita cabeceras y pies de página típicos del BOJA.
export function quitaRuidoBoja(texto) {
  return texto
    .split('\n')
    .filter(l => !/^\s*(Número|Extraordinario núm\.)\s.*página\s+\d+/i.test(l))
    .filter(l => !/^\s*BOJA\s*$/.test(l))
    .filter(l => !/^\s*\d{8}\s*$/.test(l))
    .filter(l => !/https?:\/\/www\.juntadeandalucia\.es\/eboja/i.test(l))
    .filter(l => !/^\s*(Boletín Oficial de la Junta de Andalucía|Depósito Legal|ISSN|Este documento ha sido firmado|Es copia auténtica|FIRMADO POR|VERIFICACIÓN)/i.test(l))
    .join('\n');
}

// Cabeceras de artículos y disposiciones. Sin flag i: «artículo 149» en minúscula es una cita, no una cabecera.
const CABECERA = /^((?:Artículo|ARTÍCULO)\s+(?:\d+|único|ÚNICO)(?:\s*(?:bis|ter|quater|quinquies|sexies))?\.|(?:Disposición|DISPOSICIÓN)\s+(?:adicional|transitoria|derogatoria|final|ADICIONAL|TRANSITORIA|DEROGATORIA|FINAL)\s+[^.\n]{1,40}?\.)/;
export const SOLO_INDICE = /^(Artículo|Capítulo|CAPÍTULO|Sección|SECCIÓN|Disposición|DISPOSICIÓN|Título|TÍTULO|ANEXO|Anexo)\b/;

// Une las líneas partidas por el maquetado del PDF, salvo fin de frase o inicio de enumeración.
export const uneLineas = t => t.replace(/([^.:;])\n(?!\s*(?:[a-zñ]\)|\d+\.|[–•\-]|[A-ZÁÉÍÓÚ]\)))/g, '$1 ');

// Depura el troceado: el índice y las citas del preámbulo van antes del articulado, así que
// si hay índice se descarta todo lo anterior al último «Artículo 1» y, si una referencia
// se repite, se conserva la última aparición.
export function depura(arts) {
  // Solo si hay índice (el «Artículo 1» aparece más de una vez), para no perder disposiciones de un decreto aprobatorio.
  const unos = arts.map((a, i) => a.ref === 'Artículo 1' ? i : -1).filter(i => i >= 0);
  const cuerpo = unos.length > 1 ? arts.slice(unos[unos.length - 1]) : arts;
  const utiles = cuerpo.filter(a => a.texto && !a.texto.split('\n').every(l => SOLO_INDICE.test(l.trim())));
  const ultima = new Map();
  utiles.forEach((a, i) => ultima.set(a.ref, i));
  return utiles.filter((a, i) => ultima.get(a.ref) === i);
}

// Instrucciones y circulares no tienen artículos: se ordenan en apartados «PRIMERA. Objeto», «Instrucción segunda»
// o epígrafes numerados en mayúsculas («1. DETECCIÓN DEL ALUMNADO…»). Con secciones: true se usan como cabeceras.
const ORD = '(?:PRIMER[OA]|SEGUND[OA]|TERCER[OA]|CUART[OA]|QUINT[OA]|SEXT[OA]|SÉPTIM[OA]|OCTAV[OA]|NOVEN[OA]|DÉCIM[OA](?:\\s*(?:PRIMER[OA]|SEGUND[OA]|TERCER[OA]|CUART[OA]|QUINT[OA]|SEXT[OA]|SÉPTIM[OA]|OCTAV[OA]|NOVEN[OA]))?|UNDÉCIM[OA]|DUODÉCIM[OA]|VIGÉSIM[OA])';
const SECCION = new RegExp(`^((?:(?:Instrucción|Apartado)\\s+)?${ORD}|\\d{1,2}(?=\\.\\s*[A-ZÁÉÍÓÚÑ]{3}))[.:\\-–]+\\s*[-–]?\\s*(.*)$`, 'i');
// Con subapartados también cortan los epígrafes de segundo y tercer nivel («2.1. Detección en el primer ciclo…»),
// para que los protocolos largos no queden en apartados de decenas de páginas.
const SUBAPARTADO = /^(\d{1,2}(?:\.\d{1,2}){1,3})\.?\s*([A-ZÁÉÍÓÚÑ][^]{2,110})$/;
export function esSeccion(l, { subapartados = false } = {}) {
  const s = subapartados ? l.match(SUBAPARTADO) : null;
  if (s && !/[,;:]$/.test(s[2]) && l.length <= 120) return { ref: `Apartado ${s[1]}`, titulo: s[2].replace(/\.$/, '').trim() };
  const m = l.match(SECCION);
  if (!m) return null;
  // Los epígrafes numerados solo cuentan si están en mayúsculas (no los párrafos «1. El centro…»).
  if (/^\d/.test(m[1]) && (m[2] !== m[2].toUpperCase() || m[2].length > 140)) return null;
  if (!/^\d/.test(m[1]) && l.length > 200) return null;
  return { ref: /^\d/.test(m[1]) ? `Apartado ${m[1]}` : m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase(), titulo: m[2].replace(/\.$/, '') };
}

// Trocea un texto normativo en artículos y disposiciones. Se detiene en el primer ANEXO.
export function troceaArticulos(texto, { anexos = false, secciones = false, subapartados = false } = {}) {
  const lineas = limpia(texto).split('\n');
  const out = [];
  let actual = null, enAnexo = false;
  for (const l of lineas) {
    const an = l.match(/^ANEXO\s*([IVXL]+|ÚNICO|\d+)?\b\.?\s*(.*)$/);
    if (an && out.length + (actual ? 1 : 0) >= 2) {
      // Por defecto se para en el primer anexo (modelos y tablas). Con anexos: true (protocolos), cada anexo es una sección.
      if (!anexos) break;
      if (actual) out.push(actual);
      actual = { ref: `Anexo ${an[1] || ''}`.trim(), titulo: an[2].replace(/\.$/, ''), texto: '' };
      enAnexo = true;
      continue;
    }
    const sec = !enAnexo && secciones ? esSeccion(l, { subapartados }) : null;
    if (sec) {
      if (actual) out.push(actual);
      actual = { ...sec, texto: '' };
      continue;
    }
    const m = enAnexo ? null : l.match(CABECERA);
    if (m) {
      if (actual) out.push(actual);
      const ref = m[1].replace(/\.$/, '').replace(/\s+/g, ' ');
      const resto = l.slice(m[0].length).trim();
      actual = { ref, titulo: resto.replace(/\.$/, ''), texto: '' };
    } else if (actual) {
      // En un anexo sin título en la misma línea, la primera línea es el título.
      if (enAnexo && !actual.titulo && !actual.texto && l.length < 160) { actual.titulo = l.replace(/\.$/, ''); continue; }
      actual.texto += (actual.texto ? '\n' : '') + l;
    }
  }
  if (actual) out.push(actual);
  return depura(out.map(a => ({ ...a, texto: uneLineas(a.texto).trim() })));
}

export const normaliza = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Nombre legible de la norma que dio la redacción vigente, sacado de la nota del BOE
// («Se modifica por el art. único.10 de la Ley Orgánica 3/2020, de 29 de diciembre. Ref. BOE-A-2020-17264»).
export function normaDeNota(nota) {
  const m = nota.match(/\b((?:Sentencia del (?:TC|Tribunal Constitucional)|Ley Orgánica|Ley|Real Decreto-ley|Real Decreto Legislativo|Real Decreto|Decreto-ley|Decreto Legislativo|Decreto|Orden [A-Z]{2,4}\/\d+\/\d{4}|Orden)\s+(?:\d+\/\d{4}|de \d{1,2} de [a-záéíóú]+ de \d{4})(?:,\s*de \d{1,2} de [a-záéíóú]+(?: de \d{4})?)?)/);
  return m ? m[1] : null;
}

// Extrae la nueva redacción que una norma modificadora da a un artículo: busca «artículo N … queda redactado …»
// y toma el texto entre comillas angulares que sigue.
export function extraeRedaccion(texto, ref) {
  const num = (ref.match(/(\d+|único)/i) || [])[1];
  if (!num) return null;
  const t = limpia(texto);
  const re = new RegExp(`art[íi]culo\\s+${num}\\b[^«]{0,400}?(queda(?:n)?\\s+redactad|tendr[áa]n?\\s+la\\s+siguiente\\s+redacci|se\\s+sustituye|se\\s+modifica|se\\s+a[ñn]ade)`, 'gi');
  const out = [];
  let m;
  while ((m = re.exec(t)) && out.length < 4) {
    const ini = t.indexOf('«', m.index + m[0].length);
    if (ini < 0 || ini - (m.index + m[0].length) > 300) continue;
    let prof = 0, fin = -1;
    for (let i = ini; i < Math.min(t.length, ini + 8000); i++) {
      if (t[i] === '«') prof++;
      else if (t[i] === '»' && --prof === 0) { fin = i; break; }
    }
    if (fin > ini) { out.push(uneLineas(t.slice(ini + 1, fin)).trim()); re.lastIndex = fin; }
  }
  // Otra forma frecuente: «Uno. «Artículo 14. Título…»», con el artículo entero entre comillas sin verbo delante.
  if (!out.length) {
    const re2 = new RegExp(`«\\s*Art[íi]culo\\s+${num}\\b`, 'gi');
    while ((m = re2.exec(t)) && out.length < 4) {
      let prof = 0, fin = -1;
      for (let i = m.index; i < Math.min(t.length, m.index + 12000); i++) {
        if (t[i] === '«') prof++;
        else if (t[i] === '»' && --prof === 0) { fin = i; break; }
      }
      if (fin > m.index) { out.push(uneLineas(t.slice(m.index + 1, fin)).trim()); re2.lastIndex = fin; }
    }
  }
  return out.length ? out.join('\n[…]\n') : null;
}

// Nombre corto de cada norma del catálogo tal como la citan otras disposiciones
// («Decreto 327/2010», «Orden de 20 de agosto de 2010», «Ley 17/2007»…), normalizado para buscarlo en títulos.
export function patronesCatalogo(normas) {
  const out = [];
  for (const n of normas) {
    if (n.estado === 'tramitacion' || n.estado === 'derogada') continue;
    const t = n.titulo;
    const m = t.match(/^((?:Ley Orgánica|Ley|Real Decreto Legislativo|Real Decreto|Decreto)\s+\d+\/\d{4})/) || t.match(/^((?:Orden|Instrucci[óo]n(?:es)?|Resolución)\s+de\s+\d{1,2}\s+de\s+[a-záéíóú]+\s+de\s+\d{4})/i);
    if (m) out.push({ id: n.id, nombre: m[1], clave: normaliza(m[1]) });
  }
  return out;
}

// Qué normas del catálogo cita un título («por el que se modifica el Decreto 327/2010…»).
// Para las órdenes, que se citan por su fecha, se exige además que el título no sea el de la propia norma.
// Solo cuenta si antes de la cita aparece un verbo de cambio («modifica», «deroga», «corrección de errores»…):
// así se descartan las resoluciones que solo aplican la norma («según lo dispuesto en el Decreto…»).
const VERBO = /(modific|deroga|correccion de errores|sustitu|anade|suprim|desarrolla\b|actualiza|da nueva redaccion)/;
export function citaCatalogo(titulo, patrones) {
  const t = normaliza(titulo).replace(/\s+/g, ' ');
  return patrones.filter(p => {
    const i = t.indexOf(p.clave);
    if (i <= 0) return false; // en la posición 0 es el título de la propia norma
    if (/\d/.test(t.charAt(i + p.clave.length))) return false; // «Decreto 32/2010» no casa con «Decreto 32/20101»
    return VERBO.test(t.slice(0, i));
  });
}

// Disposiciones de un boletín ordinario del BOJA (secciones 1, 2.1, 2.2 y 3; se omiten los anuncios).
// Devuelve [{ titulo, url }] o null si el boletín no existe.
export async function disposicionesBoja(anio, n) {
  const url = `https://www.juntadeandalucia.es/boja/${anio}/${n}/`;
  const r = await get(url, { accept: 'text/html' });
  if (!r) return null;
  // El índice puede listar las disposiciones o solo las secciones (s51.html…): en ese caso se abren.
  const paginas = [cheerio.load(await r.text())];
  const secciones = new Set();
  paginas[0]('a').each((_, a) => { const h = new URL(paginas[0](a).attr('href') || '', url).href; if (/\/boja\/\d{4}\/\d+\/s\d+(\.html)?$/.test(h)) secciones.add(h); });
  for (const s of secciones) {
    if (!/\/s5[1-4](\.html)?$/.test(s)) continue;
    const rs = await get(s, { accept: 'text/html' });
    if (rs) paginas.push(cheerio.load(await rs.text()));
  }
  // El título de cada disposición es texto plano; los enlaces dicen «Descargar PDF» u «Otros formatos».
  const out = [], vistos = new Set();
  for (const $ of paginas) $('a').each((_, a) => {
    const href = new URL($(a).attr('href') || '', url).href;
    if (!/\/boja\/\d{4}\/\d+\/\d+(\.html)?$/.test(href) || vistos.has(href)) return;
    let el = $(a).parent(), titulo = '';
    for (let k = 0; k < 4 && el.length; k++, el = el.parent()) {
      titulo = el.clone().find('a').remove().end().text().replace(/\s+/g, ' ').trim();
      if (titulo.length > 60) break;
    }
    if (titulo.length < 40 || titulo.length > 1200) return;
    vistos.add(href);
    out.push({ titulo, url: href });
  });
  return out;
}

// Disposiciones «ómnibus» (simplificación administrativa, medidas urgentes, modificación de varios decretos…)
// que cambian normas del catálogo sin nombrarlas en el título. A estas se les abre el texto.
export const OMNIBUS = /(simplificacion|simplifica|racionalizacion|agilizacion|medidas urgentes|mejora de la regulacion|reduccion de cargas|(diversos|varios|determinados|distintos) (decretos|ordenes|normas)|(diversas|varias|determinadas|distintas) (ordenes|normas|disposiciones))/;

// Qué normas del catálogo cita el cuerpo de una disposición como modificadas o derogadas.
// Cuenta una cita si a menos de 250 caracteres (antes o después) aparece un verbo de cambio.
const CAMBIO = /(modific|deroga|queda(n)? redactad|nueva redaccion|se suprime|se anade|se sustituye|se introduce)/;
export function citaCuerpo(texto, patrones) {
  const t = normaliza(texto).replace(/\s+/g, ' ');
  return patrones.filter(p => {
    for (let i = t.indexOf(p.clave); i >= 0; i = t.indexOf(p.clave, i + 1)) {
      if (/\d/.test(t.charAt(i + p.clave.length))) continue;
      if (CAMBIO.test(t.slice(Math.max(0, i - 250), i + p.clave.length + 250))) return true;
    }
    return false;
  });
}

// Texto de una disposición del BOJA a partir de su página (sigue el enlace al PDF si lo hay).
export async function textoBoja(url) {
  const r = await get(url, { accept: '*/*', intentos: 2 });
  if (!r) return '';
  if (/pdf/.test(r.headers.get('content-type') || '') || /\.pdf$/i.test(url)) return pdfATexto(Buffer.from(await r.arrayBuffer()), { columnas: true });
  const $ = cheerio.load(await r.text());
  const pdf = $('a').map((_, a) => new URL($(a).attr('href') || '', url).href).get().find(h => /\.pdf$/i.test(h));
  if (pdf) return textoBoja(pdf);
  $('script,style,nav,header,footer,noscript').remove();
  return $('body').text();
}

// Normas del catálogo afectadas por una disposición: primero por el título; si el título es de tipo ómnibus
// y no cita ninguna, se lee el texto completo.
export async function afectadas(d, patrones) {
  const porTitulo = citaCatalogo(d.titulo, patrones);
  if (porTitulo.length || !OMNIBUS.test(normaliza(d.titulo))) return porTitulo;
  try { return citaCuerpo(await textoBoja(d.url), patrones).map(p => ({ ...p, cuerpo: true })); } catch { return []; }
}
