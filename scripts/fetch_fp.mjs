// Descarga el currículo básico estatal de los títulos de FP: los módulos profesionales de cada real decreto
// (resultados de aprendizaje, criterios de evaluación, contenidos básicos y orientaciones pedagógicas).
//   Fuente: texto original del BOE en XML (los reales decretos de títulos casi nunca tienen texto consolidado).
//   Se guarda un fichero por real decreto en data/fp/rd/<BOE-A-…>.json con los módulos indexados por código.
//   Se descargan siempre el RD 659/2023 (anexos V a X: itinerario para la empleabilidad, digitalización,
//   sostenibilidad e inglés profesional, módulos comunes a todos los títulos) y los RD 497/2024 a 500/2024,
//   que adaptan los títulos a la Ley 3/2022 (proyecto intermodular y estructura), y el RD 127/2014, con los
//   módulos comunes de grado básico (comunicación y sociedad, ciencias aplicadas). Los RD de 2023 que
//   «actualizan» títulos (rd_extra) sustituyen módulos del real decreto original y tienen preferencia.
// Uso: node scripts/fetch_fp.mjs [--muestra N] [--forzar] [BOE-A-… …]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { get, limpia } from './lib.mjs';

export const COMUNES = ['BOE-A-2023-16889', 'BOE-A-2014-2360', 'BOE-A-2024-10682', 'BOE-A-2024-10683', 'BOE-A-2024-10684', 'BOE-A-2024-10685'];
const DIR = 'data/fp/rd';

// Trocea el XML de un real decreto en módulos profesionales: «Módulo profesional: Nombre.» seguido de «Código: 0020.».
// Un módulo acaba en el siguiente módulo o en el siguiente anexo (espacios, equipamientos, convalidaciones…).
// Algunos RD escriben «Código: 386» en vez de «0386».
const normCodigo = c => (/^\d{2,3}$/.test(c) ? c.padStart(4, '0') : c.toUpperCase());

export function modulosDeXml(xml) {
  const $ = cheerio.load(xml, { xmlMode: true });
  const titulo = limpia($('metadatos titulo').first().text());
  const cuerpo = $('texto').filter((_, e) => $(e).children('p').length > 0).first();
  const modulos = {};
  let actual = null, enAnexo = false, enCita = false;
  const cierra = () => {
    if (actual?.codigo && !modulos[actual.codigo]) modulos[actual.codigo] = { nombre: actual.nombre, texto: actual.lineas.join('\n').trim() };
    actual = null;
  };
  // Los RD de 2023 que «actualizan» un título traen los anexos nuevos citados dentro de <blockquote>, sin
  // encabezado de anexo: todo párrafo citado cuenta como anexo. Las tablas (espacios, convalidaciones) no interesan.
  cuerpo.find('p').filter((_, p) => !$(p).parents('table').length).each((_, p) => {
    const clase = $(p).attr('class') || '';
    const t = limpia($(p).text());
    if (!t) return;
    const cita = $(p).parents('blockquote').length > 0;
    if (cita !== enCita) { cierra(); enCita = cita; }
    // El encabezado del anexo viene marcado como «anexo_num», «anexo» o, en algunos RD, como párrafo normal.
    if (clase === 'anexo_num' || clase === 'anexo' || /^ANEXO\s+[IVXL]+(\s*[A-Z]\))?\.?$/i.test(t)) { cierra(); enAnexo = true; return; }
    if (!enAnexo && !enCita) return;
    // A veces el código va en la misma línea («Módulo Profesional: X. Código: 0404») o seguido de texto.
    const m = t.match(/^M[óo]dulo\s+profesional\s*:\s*(.+?)\.?(?:\s+C[óo]digo\s*:?\s*([A-Z]{0,3}\d{2,5})\.?)?$/i);
    if (m) { cierra(); actual = { nombre: m[1].trim(), codigo: m[2] ? normCodigo(m[2]) : null, lineas: [] }; return; }
    if (!actual) return;
    const c = !actual.codigo && t.match(/^C[óo]digo\s*:?\s*([A-Z]{0,3}\d{2,5})\b\.?\s*(.*)$/i);
    if (c) { actual.codigo = normCodigo(c[1]); if (c[2]) actual.lineas.push(c[2]); return; }
    if (!actual.codigo && actual.lineas.length > 3) { actual = null; return; } // no era la ficha de un módulo
    actual.lineas.push(t);
  });
  cierra();
  return { titulo, modulos };
}

async function descarga(id) {
  const url = `https://www.boe.es/diario_boe/xml.php?id=${id}`;
  const r = await get(url, { accept: 'application/xml' });
  if (!r) throw new Error('404');
  const { titulo, modulos } = modulosDeXml(await r.text());
  return { id, titulo, url: `https://www.boe.es/buscar/doc.php?id=${id}`, modulos };
}

async function main() {
  const args = process.argv.slice(2);
  const forzar = args.includes('--forzar');
  const iM = args.indexOf('--muestra');
  const muestra = iM >= 0 ? +args[iM + 1] : 0;
  const pedidos = args.filter(a => /^BOE-A-/.test(a));
  const titulos = JSON.parse(readFileSync('data/fp/titulos.json', 'utf8'));
  let ids = pedidos.length ? pedidos : [...new Set([...COMUNES, ...titulos.flatMap(t => [t.rd_boe, ...(t.rd_extra || [])]).filter(Boolean)])];
  // En las comprobaciones de una PR basta una muestra variada (comunes + títulos de grados distintos).
  if (muestra) ids = [...COMUNES, ...ids.filter(i => !COMUNES.includes(i)).filter((_, k, a) => k % Math.ceil(a.length / muestra) === 0)];
  mkdirSync(DIR, { recursive: true });
  const hoy = new Date().toISOString().slice(0, 10);
  let fallos = 0, sinModulos = 0;
  for (const id of ids) {
    const destino = `${DIR}/${id}.json`;
    const previo = existsSync(destino) ? JSON.parse(readFileSync(destino, 'utf8')) : null;
    // El texto original de un RD no cambia: se vuelve a descargar solo si se pide o si no tenía módulos.
    if (previo && !forzar && Object.keys(previo.modulos).length) continue;
    try {
      const r = await descarga(id);
      const n = Object.keys(r.modulos).length;
      if (!n) sinModulos++;
      writeFileSync(destino, JSON.stringify({ ...r, obtenido: previo && JSON.stringify(previo.modulos) === JSON.stringify(r.modulos) ? previo.obtenido : hoy }, null, 1));
      console.log(`${n ? '✓' : '·'} ${id}: ${n} módulos · ${r.titulo.slice(0, 90)}`);
    } catch (e) {
      fallos++;
      console.error(`✗ ${id}: ${e.message}`);
    }
  }
  // Comprobación de cobertura: cuántos módulos de los títulos andaluces tienen su ficha estatal.
  const fichas = {};
  for (const id of [...new Set([...COMUNES, ...titulos.flatMap(t => [t.rd_boe, ...(t.rd_extra || [])]).filter(Boolean)])]) {
    const f = `${DIR}/${id}.json`;
    if (existsSync(f)) fichas[id] = JSON.parse(readFileSync(f, 'utf8')).modulos;
  }
  let total = 0, con = 0;
  for (const t of titulos) for (const m of t.modulos) {
    // Los códigos 999x (tutoría, optativas) y los comunes andaluces de grado básico no tienen ficha estatal.
    if (!fichas[t.rd_boe] || /^(999\d|3159|316[1-4])$/.test(m.codigo)) continue;
    total++;
    if ([...(t.rd_extra || []), t.rd_boe, ...COMUNES].some(c => fichas[c]?.[m.codigo])) con++;
  }
  console.log(`${ids.length} reales decretos revisados, ${fallos} fallos, ${sinModulos} sin módulos. Módulos con currículo estatal: ${con} de ${total} (de los títulos con su RD descargado).`);
  if (fallos > Math.max(2, ids.length * 0.2)) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) main();
