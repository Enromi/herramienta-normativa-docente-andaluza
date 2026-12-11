// Genera los datos de la web a partir del catálogo y de los textos descargados.
//   site/data/corpus.json    fichas de normas con sus puntos clave y su historial de cambios
//   site/data/articulos.json texto literal troceado por artículos (para el buscador y el asistente),
//                            con la indicación de qué norma dio la redacción vigente o lo modificó después
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from 'node:fs';

const normas = JSON.parse(readFileSync('data/normas.json', 'utf8'));
const CAMBIOS = existsSync('data/modificaciones.json') ? JSON.parse(readFileSync('data/modificaciones.json', 'utf8')).cambios : [];
const porId = Object.fromEntries(normas.map(n => [n.id, n]));
const articulos = [];
const fechaBoe = f => /^\d{8}$/.test(f || '') ? `${f.slice(0, 4)}-${f.slice(4, 6)}-${f.slice(6)}` : f || null;
// «Artículo 4» casa con «Artículo 4» y no con «Artículo 40».
const mismoArt = (a, b) => a.toLowerCase().replace(/\s+/g, ' ').trim() === b.toLowerCase().replace(/\s+/g, ' ').trim();

const corpus = normas.map(n => {
  const f = `data/textos/${n.id}.json`;
  const out = { ...n };
  delete out.fuente;
  const propios = CAMBIOS.filter(c => c.norma === n.id);
  out.historial = propios.map(c => ({ tipo: c.tipo, texto: [c.arts?.length ? c.arts.join(', ') : '', c.detalle].filter(Boolean).join(': '), por: c.por, por_id: c.por_id || null, diario: c.diario || null, enlace: c.enlace || null, desde: c.desde || null, verificado: !!c.verificado, origen: 'registro' }));
  // Normas del catálogo que esta norma modifica (para mostrar «Esta norma modifica…»).
  out.modifica = CAMBIOS.filter(c => c.por_id === n.id).map(c => ({ norma: c.norma, arts: c.arts || [], detalle: c.detalle || '' }));
  if (existsSync(f)) {
    const t = JSON.parse(readFileSync(f, 'utf8'));
    for (const h of t.historial || []) out.historial.push({ tipo: h.relacion.toLowerCase(), texto: h.texto, por: null, enlace: h.id ? `https://www.boe.es/buscar/doc.php?id=${h.id}` : null, desde: null, verificado: true, origen: 'BOE' });
    const mods = t.articulos.filter(a => a.mod).length;
    out.texto = { articulos: t.articulos.length, consolidado: t.consolidado, actualizado: t.actualizado, obtenido: t.obtenido, modificados: mods };
    for (const a of t.articulos) {
      const art = { n: n.id, r: a.ref, t: a.titulo, x: a.texto, u: a.url };
      const m = [];
      // Texto consolidado del BOE: el texto ya es el vigente; se indica qué norma le dio esta redacción.
      if (a.mod) m.push({ tipo: 'redaccion', por: a.mod.norma || a.mod.id, desde: a.mod.desde || fechaBoe(a.vigencia), nota: a.mod.nota || '', enlace: `https://www.boe.es/buscar/doc.php?id=${a.mod.id}`, vigente: true });
      // Reforma ya publicada con efectos futuros: el texto mostrado sigue siendo el vigente hoy.
      if (a.futuro) m.push({ tipo: 'futuro', por: a.futuro.norma || a.futuro.id || 'una reforma posterior', desde: a.futuro.desde, nota: a.futuro.nota || '', enlace: a.futuro.id ? `https://www.boe.es/buscar/doc.php?id=${a.futuro.id}` : null, nuevo: a.futuro.texto || null, vigente: false });
      // Normas no consolidadas: el texto es el original y el cambio se avisa, con la nueva redacción si se pudo extraer.
      for (const c of propios.filter(c => c.arts?.some(r => mismoArt(r, a.ref)))) {
        const red = (t.redacciones || []).find(x => x.por === c.por && mismoArt(x.ref, a.ref));
        m.push({ tipo: c.tipo, por: c.por, por_id: c.por_id || null, desde: c.desde || null, nota: c.detalle || '', diario: c.diario || null, enlace: red?.url || c.enlace || null, nuevo: red?.texto || null, vigente: false, verificado: !!c.verificado });
      }
      if (m.length) art.m = m;
      if (a.derogado || propios.some(c => c.tipo === 'deroga' && c.arts?.some(r => mismoArt(r, a.ref)))) art.d = 1;
      articulos.push(art);
    }
  }
  return out;
});
for (const c of CAMBIOS) if (!porId[c.norma]) console.warn(`Aviso: data/modificaciones.json cita una norma que no está en el catálogo: ${c.norma}`);
mkdirSync('site/data', { recursive: true });
writeFileSync('site/data/corpus.json', JSON.stringify(corpus));
writeFileSync('site/data/articulos.json', '[\n' + articulos.map(a => JSON.stringify(a)).join(',\n') + '\n]\n');
const conCambios = articulos.filter(a => a.m).length;
const futuros = articulos.filter(a => a.m?.some(m => m.tipo === 'futuro')).length;
writeFileSync('site/data/version.json', JSON.stringify({ generado: new Date().toISOString(), normas: corpus.length, articulos: articulos.length, modificados: conCambios }));
console.log(`${corpus.length} normas, ${articulos.length} artículos, ${conCambios} con cambios posteriores señalados (${futuros} con reformas aún no en vigor)`);

// Títulos de FP: ficha andaluza de cada título (módulos y horas en Andalucía, normativa) y currículo estatal
// de sus módulos por real decreto (site/data/fp/rd/<BOE>.json), que la web carga solo al abrir un título.
if (existsSync('data/fp/titulos.json')) {
  const titulos = JSON.parse(readFileSync('data/fp/titulos.json', 'utf8'));
  mkdirSync('site/data/fp/rd', { recursive: true });
  const rds = existsSync('data/fp/rd') ? readdirSync('data/fp/rd').filter(f => f.endsWith('.json')) : [];
  const conRd = new Set();
  for (const f of rds) {
    const r = JSON.parse(readFileSync(`data/fp/rd/${f}`, 'utf8'));
    if (!Object.keys(r.modulos).length) continue;
    conRd.add(r.id);
    // Si hay redacción vigente de ese real decreto, la web usa esa y no necesita el texto original.
    if (existsSync(`data/fp/vigente/${f}`)) { if (existsSync(`site/data/fp/rd/${f}`)) unlinkSync(`site/data/fp/rd/${f}`); continue; }
    writeFileSync(`site/data/fp/rd/${f}`, JSON.stringify({ id: r.id, titulo: r.titulo, url: r.url, modulos: r.modulos }));
  }
  // Qué real decreto de 2024 (adaptación a la Ley 3/2022) modifica cada título: el artículo primero de cada uno
  // enumera los reales decretos de título a los que se aplica.
  const listas = ['rd497-2024', 'rd498-2024', 'rd499-2024', 'rd500-2024'].filter(id => existsSync(`data/textos/${id}.json`))
    .map(id => [id, JSON.parse(readFileSync(`data/textos/${id}.json`, 'utf8')).articulos[0].texto]);
  const delGrado = { 'ce-medio': 'rd497-2024', 'ce-superior': 'rd497-2024', basico: 'rd498-2024', medio: 'rd499-2024', superior: 'rd500-2024' };
  const numeros = t => [...new Set(t.normativa.filter(n => n.tipo === 'rd').map(n => n.texto.match(/Real Decreto\s+(\d+\/\d{4})/i)?.[1]).filter(Boolean))];
  // Redacción vigente de cada real decreto de título (scripts/fp_vigente.mjs) y real decreto comprobado de cada título.
  const idxVig = existsSync('data/fp/vigente/index.json') ? JSON.parse(readFileSync('data/fp/vigente/index.json', 'utf8')).titulos : {};
  const vig = {};
  if (existsSync('data/fp/vigente')) {
    mkdirSync('site/data/fp/vigente', { recursive: true });
    for (const f of readdirSync('data/fp/vigente').filter(f => /^BOE-A-.*\.json$/.test(f))) {
      const v = JSON.parse(readFileSync(`data/fp/vigente/${f}`, 'utf8'));
      vig[v.id] = v;
      writeFileSync(`site/data/fp/vigente/${f}`, JSON.stringify(v));
    }
  }
  const fp = titulos.map(t => {
    const ns = numeros(t);
    const b = idxVig[t.id];
    const v = b && vig[b.base];
    const cambios = v ? v.historial.filter(h => h.tipo === 'modifica' || h.tipo === 'correccion').length : 0;
    const modifica = listas.filter(([id]) => id === delGrado[t.grado]).filter(([, txt]) => ns.some(n => new RegExp(`Real Decreto ${n.replace('/', '\\/')}\\b`).test(txt))).map(([id]) => id);
    return { ...t, rd_texto: conRd.has(t.rd_boe), rd_2024: modifica, ...(b ? { base: b.base } : {}), ...(b?.corregido_de ? { base_corregida: b.corregido_de } : {}), cambios };
  });
  console.log(`Títulos de FP con su real decreto de adaptación de 2024 identificado: ${fp.filter(t => t.rd_2024.length).length} de ${fp.length}`);
  writeFileSync('site/data/fp.json', JSON.stringify(fp));
  console.log(`${fp.length} títulos de FP, ${conRd.size} reales decretos con currículo descargado, ${Object.keys(vig).length} con redacción vigente; ${fp.filter(t => t.cambios).length} títulos con modificaciones o correcciones posteriores`);
}

// Materias de ESO y Bachillerato: artículos donde aparece cada materia con su nombre oficial. Se buscan primero
// los nombres más largos y se tapan, para que «Tecnología» no cuente donde dice «Tecnología e Ingeniería I».
if (existsSync('data/materias.json')) {
  const cfg = JSON.parse(readFileSync('data/materias.json', 'utf8'));
  const normasM = new Set(cfg.normas);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const orden = [...cfg.materias].sort((a, b) => b.nombre.length - a.nombre.length);
  // «Matemáticas» no cuenta donde dice «Matemáticas A» si «Matemáticas A» es otra materia de la lista.
  const variantes = n => cfg.materias.some(m => /^(?:I|II|A|B)$/.test(m.nombre.slice(n.length + 1)) && m.nombre.startsWith(n + ' '));
  const re = n => new RegExp(`(?<![\\p{L}])${esc(n)}(?![\\p{L}]${variantes(n) ? '|\\s+(?:I|II|A|B)\\b' : ''})`, 'gu');
  const tapar = (cfg.tapar || []).map(re);
  const res = orden.map(m => ({ ...m, re: re(m.nombre), refs: [] }));
  for (const a of articulos) {
    if (!normasM.has(a.n)) continue;
    let txt = `${a.t || ''}\n${a.x}\n${(a.m || []).map(m => m.nuevo || '').join('\n')}`.replace(/\s+/g, ' ');
    for (const t of tapar) txt = txt.replace(t, '·');
    for (const m of res) {
      if (m.re.test(txt)) { m.refs.push([a.n, a.r]); txt = txt.replace(m.re, '·'); }
      m.re.lastIndex = 0;
    }
  }
  const salida = cfg.materias.map(m => { const r = res.find(x => x.nombre === m.nombre); return { nombre: m.nombre, etapas: m.etapas, refs: r.refs }; });
  const sin = salida.filter(m => !m.refs.length).map(m => m.nombre);
  if (sin.length) console.warn(`Aviso: materias sin ningún artículo en el texto: ${sin.join(', ')}`);
  writeFileSync('site/data/materias.json', JSON.stringify(salida));
  console.log(`${salida.length} materias de ESO y Bachillerato localizadas en el articulado`);
}
