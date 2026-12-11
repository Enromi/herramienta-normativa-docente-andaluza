// Sondeo temporal: estructura del análisis, del consolidado y de las normas posteriores de algunos RD de títulos.
import { writeFileSync, mkdirSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { get, limpia } from './lib.mjs';
const API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/';
const ids = process.argv.slice(2);
mkdirSync('sondeo', { recursive: true });
for (const id of ids) {
  const L = [];
  const log = s => L.push(s);
  try {
    const x = await (await get(`https://www.boe.es/diario_boe/xml.php?id=${id}`, { accept: 'application/xml' })).text();
    const $ = cheerio.load(x, { xmlMode: true });
    log(`# ${id} ${limpia($('metadatos titulo').first().text())}`);
    log(`estado_consolidacion: ${$('estado_consolidacion').text()} | ${$('metadatos').children().toArray().map(e => e.tagName).join(',')}`);
    log('## anteriores'); $('analisis referencias anteriores anterior').each((_, e) => log(`  ${$(e).attr('referencia')} [${$(e).find('palabra').text()}|${$(e).find('palabra').attr('codigo')}] ${limpia($(e).find('texto').text())}`));
    const post = [];
    log('## posteriores'); $('analisis referencias posteriores posterior').each((_, e) => { post.push($(e).attr('referencia')); log(`  ${$(e).attr('referencia')} [${$(e).find('palabra').text()}|${$(e).find('palabra').attr('codigo')}] ${limpia($(e).find('texto').text())}`); });
    for (const p of post.slice(0, 4)) {
      const y = await get(`https://www.boe.es/diario_boe/xml.php?id=${p}`, { accept: 'application/xml' });
      if (!y) { log(`### ${p}: 404`); continue; }
      const $y = cheerio.load(await y.text(), { xmlMode: true });
      log(`### ${p} ${limpia($y('metadatos titulo').first().text())} | consolidacion ${$y('estado_consolidacion').text()}`);
      const cuerpo = $y('texto').filter((_, e) => $y(e).children('p, blockquote, table').length > 0).first();
      const ps = cuerpo.find('p').toArray();
      log(`   ${ps.length} párrafos`);
      ps.slice(0, 120).forEach(q => log(`   [${$y(q).attr('class') || ''}${$y(q).parents('blockquote').length ? '|BQ' : ''}${$y(q).parents('table').length ? '|T' : ''}] ${limpia($y(q).text()).slice(0, 300)}`));
    }
  } catch (e) { log(`diario error ${e.message}`); }
  try {
    const m = await get(`${API}${id}/metadatos`, { accept: 'application/xml' });
    log(`## consolidado metadatos: ${m ? (await m.text()).slice(0, 1500) : '404'}`);
    if (m) {
      const t = await (await get(`${API}${id}/texto`, { accept: 'application/xml' })).text();
      const $ = cheerio.load(t, { xmlMode: true });
      $('bloque').each((_, b) => {
        const $b = $(b);
        const vs = $b.children('version').toArray().map(v => `${$(v).attr('id_norma')}@${$(v).attr('fecha_vigencia')}(${$(v).find('p').length}p)`);
        log(`  bloque ${$b.attr('id')} ${$b.attr('tipo')} «${$b.attr('titulo')}» ${vs.join(' ')}`);
      });
      // Muestra del primer anexo con más de una versión
      const b = $('bloque').toArray().find(b => $(b).attr('tipo') !== 'precepto' && $(b).children('version').length > 1);
      if (b) $(b).children('version').last().find('p').toArray().slice(0, 40).forEach(q => log(`   [${$(q).attr('class') || ''}] ${limpia($(q).text()).slice(0, 200)}`));
      const a = await get(`${API}${id}/analisis`, { accept: 'application/xml' });
      if (a) log(`## analisis API: ${(await a.text()).slice(0, 3000)}`);
    }
  } catch (e) { log(`consolidado error ${e.message}`); }
  writeFileSync(`sondeo/${id}.txt`, L.join('\n'));
  console.log(L.slice(0, 5).join('\n'));
}
