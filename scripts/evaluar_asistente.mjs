// Evaluación del asistente con el banco de preguntas (evaluacion/casos.json).
//
// Para cada pregunta: busca como la web, comprueba que llegan los artículos necesarios, pide la respuesta
// a la IA y revisa la respuesta: citas válidas, datos clave, avisos de vigencia, que no esté cortada.
//
//   node scripts/evaluar_asistente.mjs                 solo búsqueda (sin IA, gratis)
//   node scripts/evaluar_asistente.mjs --ia            con IA. Si existen CLOUDFLARE_API_TOKEN y CLOUDFLARE_ACCOUNT_ID,
//                                                      ejecuta el código de worker/ de esta rama contra Workers AI
//                                                      (prueba los cambios antes de publicarlos); si no, usa el
//                                                      asistente publicado (site/config.js).
//   --solo id1,id2   --limite N   --salida evaluacion/resultados
//   --modelo @cf/...  prueba otro modelo de Workers AI (solo con la API, sin modelo de reserva)
//
// Gasta cupo diario gratuito de Workers AI (unas decenas de neuronas por pregunta): lanzarla a mano, no en cada cambio.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { cargaWeb } from './web_sim.mjs';

const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const conIA = args.includes('--ia');
const solo = opt('--solo')?.split(',').filter(Boolean);
const limite = +opt('--limite') || Infinity;
const salida = opt('--salida') || 'evaluacion/resultados';
const modelo = opt('--modelo');

const hace3 = new Date(Date.now() - 3 * 365 * 864e5).toISOString().slice(0, 10);
const N = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const { casos: todos } = JSON.parse(readFileSync(new URL('../evaluacion/casos.json', import.meta.url), 'utf8'));
const casos = todos.filter(c => !solo || solo.includes(c.id)).slice(0, limite);
const nd = await cargaWeb();

// ---------- Cómo se pide la respuesta ----------
let pedir = null, modo = 'solo búsqueda';
if (conIA) {
  const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: cuenta } = process.env;
  if (token && cuenta) {
    // El worker de esta rama, con su configuración (wrangler.toml), y Workers AI por la API REST.
    const worker = (await import('../worker/src/index.js')).default;
    const toml = readFileSync(new URL('../worker/wrangler.toml', import.meta.url), 'utf8');
    const v = k => toml.match(new RegExp(`^${k}\\s*=\\s*"([^"]+)"`, 'm'))?.[1];
    const env = {
      ORIGEN: v('ORIGEN'), MODELO: modelo || v('MODELO'), MODELO_RESERVA: modelo ? null : v('MODELO_RESERVA'),
      AI: { run: async (modelo, entrada) => {
        const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${cuenta}/ai/run/${modelo}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(entrada) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false) throw new Error(`${r.status} ${JSON.stringify(j.errors || j).slice(0, 300)}`);
        return j.result;
      } },
    };
    pedir = async cuerpo => { const r = await worker.fetch(new Request('https://local/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: env.ORIGEN }, body: JSON.stringify(cuerpo) }), env); return r.json(); };
    modo = `código del worker de esta rama + Workers AI (${env.MODELO})`;
  } else {
    const url = readFileSync(new URL('../site/config.js', import.meta.url), 'utf8').match(/ASISTENTE_URL\s*=\s*"([^"]+)"/)?.[1];
    if (!url) throw new Error('No hay dirección del asistente en site/config.js');
    pedir = async cuerpo => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://enromi.github.io' }, body: JSON.stringify(cuerpo) }); return r.json().catch(() => ({ error: `HTTP ${r.status}` })); };
    modo = `asistente publicado (${url})`;
  }
}
const espera = ms => new Promise(r => setTimeout(r, ms));
// El asistente publicado admite 6 preguntas por minuto y dirección IP.
const pausa = conIA && !process.env.CLOUDFLARE_API_TOKEN ? 11000 : 1500;

// ---------- Comprobaciones ----------
function revisaBusqueda(c, fr) {
  const llegan = new Set(fr.filter(f => f.k?.tipo === 'art').map(f => `${f.k.n}|${f.k.r}`));
  const fichas = new Set(fr.filter(f => f.k?.tipo === 'ficha').map(f => f.k.n));
  return [...(c.articulos || []).map(e => [].concat(e)).filter(alt => !alt.some(k => llegan.has(k))).map(alt => `no llega ${alt.join(' o ')}`),
    ...(c.fichas || []).filter(id => !fichas.has(id)).map(id => `no llega la ficha de ${id}`)];
}
function revisaRespuesta(c, fr, respIA) {
  const fallos = [], avisos = [];
  // Se revisa lo que ve el docente: la respuesta y el bloque «Actualizaciones» que la web añade debajo.
  const resp = [respIA, ...nd.actualizaciones(fr, respIA)].join('\n');
  const t = N(resp);
  const citas = [...resp.matchAll(/\[(\d+)\]/g)].map(m => +m[1]);
  const malas = [...new Set(citas.filter(n => n < 1 || n > fr.length))];
  if (malas.length) fallos.push(`cita fragmentos que no existen: ${malas.map(n => `[${n}]`).join(' ')}`);
  if (c.tipo !== 'fuera' && !citas.length) fallos.push('no cita ningún fragmento');
  if (!/[.!?)»:\]*]\s*$/.test(respIA.trim())) avisos.push('la respuesta parece cortada');
  for (const re of c.debe || []) if (!new RegExp(re).test(t)) fallos.push(`falta «${re}»`);
  for (const re of c.no || []) if (new RegExp(re).test(t)) fallos.push(`contiene «${re}»`);
  // Vigencia de los fragmentos citados: la respuesta debe nombrar la norma que modificó o derogó.
  const citados = [...new Set(citas)].map(n => fr[n - 1]).filter(Boolean);
  const numNorma = s => (String(s).match(/\d+\/\d{4}/) || [String(s).match(/\d{1,2} de [a-z]+ de \d{4}/i)?.[0]])[0];
  for (const f of citados) {
    for (const m of String(f.estado || '').matchAll(/(MODIFICADO por|redacción dada por|CAMBIO PREVISTO: desde \S+ regirá una nueva redacción dada por|NORMA DEROGADA por) ([^.;:(]+)(?:\(en vigor desde (\d{4}-\d{2}-\d{2})\))?/g)) {
      // Como la web: una redacción consolidada de hace más de tres años (LOE en la redacción de la LOMLOE) no exige aviso.
      if (m[1] === 'redacción dada por' && (!m[3] || m[3] < hace3)) continue;
      const id = numNorma(m[2]);
      if (id && !t.includes(N(id))) fallos.push(`cita ${f.norma} · ${f.ref.slice(0, 40)} sin nombrar la norma que lo cambia (${m[2].trim()})`);
    }
    if (f.vigente === false && !f.derogada && !/tramitacion|no esta en vigor|no vigente|proyecto/.test(t)) fallos.push(`cita una norma en tramitación (${f.norma}) sin advertirlo`);
  }
  if (c.tipo === 'fuera' && citas.length) fallos.push('responde con citas a una pregunta ajena a la normativa');
  if (c.tipo === 'fuera' && !/no (encuentro|tengo|puedo|aparece|contienen|incluyen|se recoge|hay)|no permiten|no bastan|no se (menciona|recoge|regula)|fuera|no (es|esta) (posible|relacionad)/.test(t)) avisos.push('no dice claramente que no puede responder');
  return { fallos, avisos };
}

// ---------- Ejecución ----------
const res = [];
for (const [i, c] of casos.entries()) {
  const fr = nd.fragmentos(c.q);
  const r = { id: c.id, tema: c.tema, q: c.q, fragmentos: fr.map(f => `${f.norma} · ${f.ref}`), busqueda: revisaBusqueda(c, fr) };
  if (pedir) {
    if (i) await espera(pausa);
    let j;
    for (let intento = 0; intento < 3; intento++) {
      try { j = await pedir({ pregunta: c.q, fragmentos: fr.map(({ oficial, k, url, ...f }) => f) }); } catch (e) { j = { error: String(e.message || e) }; }
      if (!/Demasiadas|no está disponible/.test(j.error || '')) break;
      await espera(20000);
    }
    if (j.respuesta) Object.assign(r, { respuesta: j.respuesta, actualizaciones: nd.actualizaciones(fr, j.respuesta) }, revisaRespuesta(c, fr, j.respuesta));
    else Object.assign(r, { error: j.error || 'sin respuesta', fallos: [`error: ${j.error || 'sin respuesta'}`], avisos: [] });
  }
  r.ok = !r.busqueda.length && !(r.fallos || []).length;
  res.push(r);
  console.log(`${r.ok ? 'OK  ' : 'FALLA'} ${c.id}${r.ok ? '' : ': ' + [...r.busqueda, ...(r.fallos || [])].join('; ')}`);
}

// ---------- Informe ----------
const ok = res.filter(r => r.ok).length, okBusq = res.filter(r => !r.busqueda.length).length;
const fecha = new Date().toISOString().slice(0, 16).replace('T', ' ');
let md = `# Evaluación del asistente (${fecha} UTC)\n\nModo: ${modo}. Preguntas: ${res.length}.\n\n`;
md += `- Búsqueda: ${okBusq} de ${res.length} reciben todos los artículos necesarios.\n`;
if (pedir) md += `- Respuesta completa correcta: ${ok} de ${res.length}.\n`;
const temas = [...new Set(res.map(r => r.tema))];
md += `\n| Tema | Correctas |\n|---|---|\n${temas.map(t => { const x = res.filter(r => r.tema === t); return `| ${t} | ${x.filter(r => r.ok).length} de ${x.length} |`; }).join('\n')}\n`;
const malas = res.filter(r => !r.ok);
if (malas.length) md += `\n## Fallos\n\n${malas.map(r => `### ${r.id}\n**${r.q}**\n\n${[...r.busqueda, ...(r.fallos || [])].map(f => `- ${f}`).join('\n')}${r.avisos?.length ? '\n' + r.avisos.map(a => `- (aviso) ${a}`).join('\n') : ''}\n\nArtículos enviados: ${r.fragmentos.map((f, k) => `[${k + 1}] ${f}`).join('; ')}\n${r.respuesta ? `\n> ${r.respuesta.replace(/\n+/g, '\n> ')}\n` : ''}${r.actualizaciones?.length ? `\nActualizaciones añadidas por la web: ${r.actualizaciones.join(' ')}\n` : ''}`).join('\n')}`;
const avisosOk = res.filter(r => r.ok && r.avisos?.length);
if (avisosOk.length) md += `\n## Avisos\n\n${avisosOk.map(r => `- ${r.id}: ${r.avisos.join('; ')}`).join('\n')}\n`;
if (pedir) md += `\n## Todas las respuestas\n\n${res.filter(r => r.respuesta).map(r => `<details><summary>${r.ok ? '✅' : '❌'} ${r.id}: ${r.q}</summary>\n\n${r.respuesta}${r.actualizaciones?.length ? `\n\n**Actualizaciones:** ${r.actualizaciones.join(' ')}` : ''}\n\n</details>`).join('\n')}\n`;
mkdirSync(salida, { recursive: true });
writeFileSync(`${salida}/ultimo.md`, md);
writeFileSync(`${salida}/ultimo.json`, JSON.stringify({ fecha, modo, resultados: res }, null, 1));
if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, md, { flag: 'a' });
console.log(`\n${pedir ? `Correctas: ${ok} de ${res.length}. ` : ''}Búsqueda: ${okBusq} de ${res.length}. Informe: ${salida}/ultimo.md`);
