// Sondeo temporal 2: censo del análisis de todos los RD de títulos y volcado completo de algunas disposiciones.
import { writeFileSync, readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { get, limpia } from './lib.mjs';
const args = process.argv.slice(2);
const xml = async id => { const r = await get(`https://www.boe.es/diario_boe/xml.php?id=${id}`, { accept: 'application/xml' }); return r ? cheerio.load(await r.text(), { xmlMode: true }) : null; };
if (args[0] === 'censo') {
  const titulos = JSON.parse(readFileSync('data/fp/titulos.json', 'utf8'));
  const ids = [...new Set(titulos.flatMap(t => [t.rd_boe, ...(t.rd_extra || [])]).filter(Boolean))];
  const L = [], post = {};
  for (const id of ids) {
    const $ = await xml(id); if (!$) { L.push(`${id} 404`); continue; }
    L.push(`# ${id} ${limpia($('metadatos titulo').first().text()).slice(0, 150)}`);
    $('analisis referencias anteriores anterior').each((_, e) => { const c = $(e).find('palabra').attr('codigo'); if (/270|407|201|210/.test(c)) L.push(`  < ${$(e).attr('referencia')} [${$(e).find('palabra').text()}] ${limpia($(e).find('texto').text()).slice(0, 200)}`); });
    $('analisis referencias posteriores posterior').each((_, e) => { const r = $(e).attr('referencia'); post[r] = (post[r] || 0) + 1; L.push(`  > ${r} [${$(e).find('palabra').text()}|${$(e).find('palabra').attr('codigo')}] ${limpia($(e).find('texto').text()).slice(0, 250)}`); });
  }
  L.push('## posteriores por frecuencia');
  for (const [r, n] of Object.entries(post).sort((a, b) => b[1] - a[1])) L.push(`${r} ${n}`);
  writeFileSync('sondeo/censo.txt', L.join('\n'));
} else for (const id of args) {
  const $ = await xml(id); const L = [];
  if (!$) { writeFileSync(`sondeo/full-${id}.txt`, '404'); continue; }
  L.push(`# ${id} ${limpia($('metadatos titulo').first().text())} ${$('fecha_publicacion').first().text()}`);
  const cuerpo = $('texto').filter((_, e) => $(e).children('p, blockquote, table').length > 0).first();
  cuerpo.find('p').toArray().slice(0, 900).forEach(q => L.push(`[${$(q).attr('class') || ''}${$(q).parents('blockquote').length ? '|BQ' : ''}${$(q).parents('table').length ? '|T' : ''}] ${limpia($(q).text()).slice(0, 260)}`));
  writeFileSync(`sondeo/full-${id}.txt`, L.join('\n'));
}
