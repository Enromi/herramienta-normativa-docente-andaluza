// Barrido del BOJA hacia atrás: recorre los boletines de los años indicados y lista las disposiciones
// que citan en su título una norma andaluza del catálogo, o que, siendo de simplificación o de modificación de
// varias normas, la modifican en su articulado (modificaciones, derogaciones, correcciones, desarrollos).
// Sirve para completar data/modificaciones.json con lo publicado antes de que existiera la revisión semanal.
// Uso: node scripts/barrido_boja.mjs [desde] [hasta]   (por defecto, desde 2007 hasta el año actual)
// Escribe barrido.md con los hallazgos agrupados por norma.
import { readFileSync, writeFileSync } from 'node:fs';
import { disposicionesBoja, patronesCatalogo, afectadas } from './lib.mjs';

const normas = JSON.parse(readFileSync('data/normas.json', 'utf8'));
const andaluzas = normas.filter(n => n.ambito === 'Andalucía');
const PATRONES = patronesCatalogo(andaluzas);
const desde = +(process.argv[2] || 2007), hasta = +(process.argv[3] || new Date().getUTCFullYear());
const hallazgos = new Map(PATRONES.map(p => [p.id, []]));
let boletines = 0;

for (let anio = desde; anio <= hasta; anio++) {
  let fallos = 0;
  for (let n = 1; fallos < 4 && n < 400; n += 4) {
    // Cuatro boletines a la vez para no tardar horas, sin cargar en exceso el servidor.
    const lote = await Promise.all([0, 1, 2, 3].map(k => disposicionesBoja(anio, n + k).catch(() => null)));
    for (const [k, disp] of lote.entries()) {
      if (!disp) { fallos++; continue; }
      fallos = 0; boletines++;
      for (const d of disp) {
        for (const p of await afectadas(d, PATRONES)) {
          hallazgos.get(p.id).push({ anio, n: n + k, cuerpo: p.cuerpo, ...d });
        }
      }
    }
  }
  console.log(`${anio}: revisado (${boletines} boletines en total)`);
}

let md = `Barrido del BOJA ${desde}-${hasta}: ${boletines} boletines revisados.\n\n`;
md += 'Disposiciones cuyo título cita una norma andaluza del catálogo y habla de modificar, derogar, corregir o desarrollar, y decretos u órdenes de simplificación que la modifican en su articulado (marcados «en el articulado»). ';
md += 'Revisa cada una y añade a `data/modificaciones.json` las que cambien artículos concretos.\n';
for (const p of PATRONES) {
  const h = hallazgos.get(p.id);
  md += `\n### ${p.nombre} (\`${p.id}\`): ${h.length ? h.length : 'sin hallazgos'}\n\n`;
  for (const x of h) md += `- BOJA ${x.anio} núm. ${x.n} · [${x.titulo.slice(0, 300)}](${x.url})${x.cuerpo ? ' · en el articulado' : ''}\n`;
}
if (md.length > 60000) md = md.slice(0, 60000) + '\n\n(Lista recortada: lanza el barrido por tramos de años más cortos.)\n';
writeFileSync('barrido.md', md);
console.log(md);
