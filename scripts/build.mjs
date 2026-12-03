// Genera los datos de la web a partir del catálogo y de los textos descargados.
//   site/data/corpus.json    fichas de normas con sus puntos clave
//   site/data/articulos.json texto literal troceado por artículos (para el buscador y el asistente)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const normas = JSON.parse(readFileSync('data/normas.json', 'utf8'));
const articulos = [];
const corpus = normas.map(n => {
  const f = `data/textos/${n.id}.json`;
  const out = { ...n };
  delete out.fuente;
  if (existsSync(f)) {
    const t = JSON.parse(readFileSync(f, 'utf8'));
    out.texto = { articulos: t.articulos.length, consolidado: t.consolidado, actualizado: t.actualizado, obtenido: t.obtenido };
    t.articulos.forEach(a => articulos.push({ n: n.id, r: a.ref, t: a.titulo, x: a.texto, u: a.url }));
  }
  return out;
});
mkdirSync('site/data', { recursive: true });
writeFileSync('site/data/corpus.json', JSON.stringify(corpus));
writeFileSync('site/data/articulos.json', '[\n' + articulos.map(a => JSON.stringify(a)).join(',\n') + '\n]\n');
writeFileSync('site/data/version.json', JSON.stringify({ generado: new Date().toISOString(), normas: corpus.length, articulos: articulos.length }));
console.log(`${corpus.length} normas, ${articulos.length} artículos`);
