// Utilidades compartidas: descarga con reintentos, limpieza de texto y troceado en artículos.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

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
  throw ultimo;
}

export const limpia = s => s.replace(/ /g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();

// Convierte un PDF del BOJA en texto plano con pdftotext (poppler-utils).
// -layout es necesario: sin él, pdftotext desordena párrafos de la misma página.
export function pdfATexto(buffer) {
  const dir = mkdtempSync(join(tmpdir(), 'boja-'));
  try {
    const f = join(dir, 'd.pdf');
    writeFileSync(f, buffer);
    return execFileSync('pdftotext', ['-enc', 'UTF-8', '-layout', f, '-'], { maxBuffer: 256 * 1024 * 1024 }).toString('utf8');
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

// Trocea un texto normativo en artículos y disposiciones. Se detiene en el primer ANEXO.
export function troceaArticulos(texto) {
  const lineas = limpia(texto).split('\n');
  const out = [];
  let actual = null;
  for (const l of lineas) {
    if (/^ANEXO\b/.test(l) && out.length + (actual ? 1 : 0) >= 2) break;
    const m = l.match(CABECERA);
    if (m) {
      if (actual) out.push(actual);
      const ref = m[1].replace(/\.$/, '').replace(/\s+/g, ' ');
      const resto = l.slice(m[0].length).trim();
      actual = { ref, titulo: resto.replace(/\.$/, ''), texto: '' };
    } else if (actual) {
      actual.texto += (actual.texto ? '\n' : '') + l;
    }
  }
  if (actual) out.push(actual);
  return depura(out.map(a => ({ ...a, texto: uneLineas(a.texto).trim() })));
}

export const normaliza = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
