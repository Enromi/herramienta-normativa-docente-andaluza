// Revisa los sumarios del BOE y del BOJA publicados desde la última revisión
// y anota en novedades.md las disposiciones que parecen educativas.
// El estado (último día/número revisado) se guarda en data/estado.json.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { get, normaliza, patronesCatalogo, citaCatalogo, disposicionesBoja, afectadas } from './lib.mjs';

const CLAVES = /(educa|ensenanza|docente|profesorado|formacion profesional|bachillerato|secundaria|alumnado|escolar|centros? (docentes|educativos)|curricul|titulos? de tecnico|cursos? de especializacion)/;
const DESCARTA = /(universidad|universitari|nombramiento|cese |convenio|emplaza|recurso contencioso|guardia civil|militar|fuerzas armadas|anuncio|licitacion|contratos?|antidopaje|correccion de errores|centro de referencia nacional|patronato municipal)/;
const estado = existsSync('data/estado.json') ? JSON.parse(readFileSync('data/estado.json', 'utf8')) : {};
const hallazgos = [];
const PATRONES = patronesCatalogo(JSON.parse(readFileSync('data/normas.json', 'utf8')));
// Una disposición que cita una norma del catálogo se recoge siempre (aunque sea una corrección de errores),
// porque puede modificarla, derogarla o desarrollarla.
// Los decretos de simplificación o que modifican «diversos decretos» se leen enteros, porque suelen cambiar
// normas del catálogo sin nombrarlas en el título.
const evalua = async d => {
  const afecta = await afectadas(d, PATRONES);
  const t = normaliza(d.titulo);
  return afecta.length ? afecta : (CLAVES.test(t) && !DESCARTA.test(t) ? [] : null);
};
const fmt = d => d.toISOString().slice(0, 10).replace(/-/g, '');

// BOE: recorre el sumario JSON de cada día y recoge las entradas con identificador y título.
function recoge(nodo, depto, out) {
  if (Array.isArray(nodo)) return nodo.forEach(x => recoge(x, depto, out));
  if (!nodo || typeof nodo !== 'object') return;
  const esDepto = !nodo.identificador && nodo.nombre && ('epigrafe' in nodo || 'item' in nodo);
  const d = esDepto ? nodo.nombre : depto;
  if (nodo.identificador && nodo.titulo) {
    const html = typeof nodo.url_html === 'string' ? nodo.url_html : `https://www.boe.es/diario_boe/txt.php?id=${nodo.identificador}`;
    out.push({ id: nodo.identificador, titulo: nodo.titulo, depto: d || '', url: html });
  }
  for (const v of Object.values(nodo)) if (typeof v === 'object') recoge(v, d, out);
}

async function revisaBoe() {
  const hoy = new Date();
  const desde = estado.boe_ultimo ? new Date(`${estado.boe_ultimo.slice(0, 4)}-${estado.boe_ultimo.slice(4, 6)}-${estado.boe_ultimo.slice(6)}T12:00:00Z`) : new Date(hoy.getTime() - 7 * 864e5);
  for (let d = new Date(desde.getTime() + 864e5); d <= hoy; d = new Date(d.getTime() + 864e5)) {
    const r = await get(`https://www.boe.es/datosabiertos/api/boe/sumario/${fmt(d)}`, { accept: 'application/json' });
    if (r) {
      const items = [];
      recoge((await r.json()).data, '', items);
      for (const it of items) {
        if (!it.id.startsWith('BOE-A')) continue;
        const afecta = citaCatalogo(it.titulo, PATRONES);
        const t = normaliza(`${it.depto} ${it.titulo}`);
        if (afecta.length || (CLAVES.test(t) && !DESCARTA.test(normaliza(it.titulo)))) hallazgos.push({ diario: 'BOE', fecha: fmt(d), afecta, ...it });
      }
    }
    estado.boe_ultimo = fmt(d);
  }
}

// BOJA: no hay API; se leen los índices de cada boletín ordinario a partir del último revisado.
async function revisaBoja() {
  const anioActual = new Date().getUTCFullYear();
  let { anio = anioActual, ultimo = 0 } = estado.boja || {};
  let fallosSeguidos = 0;
  for (let n = ultimo + 1, revisados = 0; revisados < 15 && fallosSeguidos < 2; n++, revisados++) {
    const disp = await disposicionesBoja(anio, n);
    if (!disp) {
      fallosSeguidos++;
      if (fallosSeguidos === 2 && anio < anioActual) { anio = anioActual; n = 0; ultimo = 0; fallosSeguidos = 0; }
      continue;
    }
    fallosSeguidos = 0;
    ultimo = n;
    for (const { titulo, url } of disp) {
      const afecta = await evalua({ titulo, url });
      if (afecta) hallazgos.push({ diario: 'BOJA', fecha: `${anio} núm. ${n}`, afecta, titulo: titulo.slice(0, 400), url });
    }
  }
  estado.boja = { anio, ultimo };
}

const errores = [];
for (const [nombre, fn] of [['BOE', revisaBoe], ['BOJA', revisaBoja]]) {
  try { await fn(); } catch (e) { errores.push(`${nombre}: ${e.message}`); }
}
writeFileSync('data/estado.json', JSON.stringify(estado, null, 1) + '\n');

const vistos = new Set();
const unicos = hallazgos.filter(h => !vistos.has(h.url) && vistos.add(h.url));
let md = '';
const linea = h => `- **${h.diario} ${h.fecha}** · [${h.titulo}](${h.url})${h.depto ? ` · _${h.depto}_` : ''}${h.afecta?.length ? ` · cita: ${h.afecta.map(a => `\`${a.id}\` (${a.nombre}${a.cuerpo ? ', en el articulado' : ''})`).join(', ')}` : ''}\n`;
const afectan = unicos.filter(h => h.afecta?.length), resto = unicos.filter(h => !h.afecta?.length);
if (afectan.length) {
  md += `### Afectan a normas del catálogo (${afectan.length})\n\n`;
  md += 'Pueden modificar, derogar o desarrollar normas que ya están en la herramienta. ';
  md += 'Si la norma afectada se publica en el BOE con texto consolidado, la actualización semanal recoge el cambio sola. ';
  md += 'Si es del BOJA, añade el cambio a `data/modificaciones.json` (norma, artículos, norma modificadora, enlace y fecha) para que la web avise en los artículos afectados.\n\n';
  for (const h of afectan) md += linea(h);
  md += '\n';
}
if (resto.length) {
  md += `### Otras disposiciones posiblemente educativas (${resto.length})\n\n`;
  md += 'Revisa cada una y, si afecta a ESO, Bachillerato o FP, añádela a `data/normas.json`.\n\n';
  for (const h of resto) md += linea(h);
}
if (errores.length) md += `\n**Errores en la revisión:**\n${errores.map(e => `- ${e}`).join('\n')}\n`;
writeFileSync('novedades.md', md);
console.log(md || 'Sin novedades.');
