// Informe de calidad de los textos descargados: artículos por norma y una muestra de cada uno.
import { readdirSync, readFileSync } from 'node:fs';
for (const f of readdirSync('data/textos').filter(f => f.endsWith('.json')).sort()) {
  const t = JSON.parse(readFileSync(`data/textos/${f}`, 'utf8'));
  const a = t.articulos;
  const vacios = a.filter(x => !x.texto).length;
  console.log(`\n## ${t.id}: ${a.length} artículos${vacios ? `, ${vacios} sin texto` : ''}${t.actualizado ? `, actualizado ${t.actualizado}` : ''}`);
  console.log(`   refs: ${a.slice(0, 6).map(x => x.ref).join(' | ')} … ${a.slice(-3).map(x => x.ref).join(' | ')}`);
  const m = a[Math.min(3, a.length - 1)];
  console.log(`   muestra ${m.ref} «${m.titulo}»: ${m.texto.slice(0, 220).replace(/\n/g, ' ⏎ ')}`);
}
