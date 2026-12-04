// Informe de calidad de los textos descargados: artículos por norma y una muestra de cada uno.
import { readdirSync, readFileSync } from 'node:fs';
for (const f of readdirSync('data/textos').filter(f => f.endsWith('.json')).sort()) {
  const t = JSON.parse(readFileSync(`data/textos/${f}`, 'utf8'));
  const a = t.articulos;
  const vacios = a.filter(x => !x.texto).length;
  console.log(`\n## ${t.id}: ${a.length} artículos${vacios ? `, ${vacios} sin texto` : ''}${t.actualizado ? `, actualizado ${t.actualizado}` : ''}`);
  console.log(`   refs: ${a.slice(0, 6).map(x => x.ref).join(' | ')} … ${a.slice(-3).map(x => x.ref).join(' | ')}`);
  const m = a[Math.min(3, a.length - 1)];
  const mods = a.filter(x => x.mod), der = a.filter(x => x.derogado);
  if (t.consolidado) console.log(`   vigencia: ${mods.length} artículos con redacción posterior (${mods.filter(x => x.mod.norma).length} con nombre de norma), ${der.length} derogados, historial ${t.historial?.length ?? 'sin datos'}${mods[0] ? ` · ej. ${mods[0].ref}: ${mods[0].mod.norma || mods[0].mod.id} desde ${mods[0].mod.desde} «${mods[0].mod.nota.slice(0, 120)}»` : ''}${t.historial?.[0] ? ` · hist. «${t.historial[0].relacion}: ${t.historial[0].texto.slice(0, 120)}»` : ''}`);
  for (const r of t.redacciones || []) console.log(`   redacción de ${r.ref} según ${r.por}: ${r.texto ? r.texto.slice(0, 200) : 'NO EXTRAÍDA'} (${r.url})`);
  console.log(`   muestra ${m.ref} «${m.titulo}»: ${m.texto.slice(0, 220).replace(/\n/g, ' ⏎ ')}`);
}
