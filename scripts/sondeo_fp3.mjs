import { writeFileSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { get, limpia } from './lib.mjs';
const L = [];
const xml = async id => { const r = await get(`https://www.boe.es/diario_boe/xml.php?id=${id}`, { accept: 'application/xml' }); return r ? cheerio.load(await r.text(), { xmlMode: true }) : null; };
for (const id of ['BOE-A-2021-8658', 'BOE-A-2012-2400', 'BOE-A-2011-8628', 'BOE-A-2022-2119', 'BOE-A-2012-3443']) {
  const $ = await xml(id); if (!$) { L.push(`${id} 404`); continue; }
  L.push(`# ${id} ${limpia($('metadatos titulo').first().text())}`);
  $('analisis referencias anteriores anterior').each((_, e) => L.push(`  < ${$(e).attr('referencia')} [${$(e).find('palabra').text()}|${$(e).find('palabra').attr('codigo')}] ${limpia($(e).find('texto').text())}`));
  const cuerpo = $('texto').filter((_, e) => $(e).children('p, blockquote, table').length > 0).first();
  cuerpo.find('p').toArray().slice(0, 80).forEach(q => L.push(`[${$(q).attr('class') || ''}${$(q).parents('blockquote').length ? '|BQ' : ''}] ${limpia($(q).text()).slice(0, 400)}`));
}
for (const id of ['BOE-A-2024-10685', 'BOE-A-2024-10684', 'BOE-A-2024-10682', 'BOE-A-2024-10683', 'BOE-A-2023-16889', 'BOE-A-2023-13221', 'BOE-A-2020-17274']) {
  const $ = await xml(id);
  L.push(`# posteriores de ${id}`);
  $('analisis referencias posteriores posterior').each((_, e) => L.push(`  > ${$(e).attr('referencia')} [${$(e).find('palabra').text()}|${$(e).find('palabra').attr('codigo')}] ${limpia($(e).find('texto').text()).slice(0, 200)}`));
  if (id === 'BOE-A-2024-10685') {
    const ps = $('texto').filter((_, e) => $(e).children('p').length > 0).first().find('p').toArray();
    let on = 0;
    ps.forEach((q, i) => { const t = limpia($(q).text()); if (/^Artículo cuarto/.test(t) && $(q).attr('class') === 'articulo') on = 60; if (/Real Decreto 686\/2010/.test(t) && /anexo/.test($(q).attr('class') || '')) on = 40; if (on-- > 0) L.push(`  {${$(q).attr('class') || ''}${$(q).parents('blockquote').length ? '|BQ' : ''}${$(q).parents('table').length ? '|T' : ''}} ${t.slice(0, 300)}`); });
  }
}
for (const u of ['https://www.boe.es/eli/es/rd/2017/06/23/651', 'https://www.boe.es/eli/es/rd/2017/06/23/651/dof/spa/xml']) {
  try { const r = await fetch(u, { redirect: 'follow', headers: { 'User-Agent': 'normativa-docente/1.0' } }); const t = await r.text(); L.push(`ELI ${u} → ${r.status} ${r.url} ids: ${[...new Set(t.match(/BOE-A-\d{4}-\d+/g) || [])].slice(0, 5)} ${t.slice(0, 300).replace(/\s+/g, ' ')}`); } catch (e) { L.push(`ELI ${u} error ${e.message}`); }
}
writeFileSync('sondeo/s3.txt', L.join('\n'));
