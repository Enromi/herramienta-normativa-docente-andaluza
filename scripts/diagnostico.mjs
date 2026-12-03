// Diagnóstico temporal: muestra dónde aparecen las primeras cabeceras de artículo en un PDF del BOJA.
import { get, pdfATexto, quitaRuidoBoja, limpia } from './lib.mjs';
const url = process.argv[2];
const r = await get(url, { accept: 'application/pdf' });
for (const modo of [[], ['-layout']]) {
  console.log(`\n===== modo ${modo.join(' ') || 'normal'}`);
  const { execFileSync } = await import('node:child_process');
  const { writeFileSync } = await import('node:fs');
  writeFileSync('/tmp/d.pdf', Buffer.from(await r.clone().arrayBuffer()));
  const t = limpia(quitaRuidoBoja(execFileSync('pdftotext', ['-enc', 'UTF-8', ...modo, '/tmp/d.pdf', '-']).toString('utf8'))).split('\n');
  t.forEach((l, i) => { if (/^(Artículo|ARTÍCULO)\s+[1-4]\b/.test(l)) console.log(`${i}: ${l.slice(0, 90)}  ‖ prev: ${t[i - 1]?.slice(0, 60)} ‖ next: ${t[i + 1]?.slice(0, 60)}`); });
}
