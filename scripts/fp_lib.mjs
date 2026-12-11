// Funciones puras para obtener la redacción VIGENTE de los reales decretos de títulos de FP.
// El BOE no publica texto consolidado de estos reales decretos: hay que partir del texto original y aplicar,
// por orden de publicación, lo que dicen las normas posteriores que su análisis enumera:
//   · reales decretos que «actualizan» un título (sustituyen artículos y módulos del anexo I entre comillas),
//   · reales decretos de modificación general (497 a 500/2024: cambios por grupos de títulos),
//   · correcciones de errores («donde dice: «…», debe decir: «…»»).
import * as cheerio from 'cheerio';

export const limpiaT = s => s.replace(/[\u00a0\u2000-\u200b\u202f\u3000]/g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
const sinTildes = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
export const nrm = s => sinTildes(s).toLowerCase().replace(/[«»"“”'‘’]/g, '').replace(/\s+/g, ' ').trim();

// Documento del diario del BOE (xml.php) en una estructura plana: metadatos, párrafos del cuerpo (con clase,
// si van citados entre comillas en un <blockquote> y si están en una tabla) y referencias del análisis.
export function leeDiario(xml) {
  const $ = cheerio.load(xml, { xmlMode: true });
  const m = s => limpiaT($(`metadatos ${s}`).first().text());
  const cuerpo = $('texto').filter((_, e) => $(e).children('p, blockquote, table').length > 0).first();
  const ps = cuerpo.find('p').toArray().map(p => ({ c: $(p).attr('class') || '', t: limpiaT($(p).text()), bq: $(p).parents('blockquote').length > 0, tabla: $(p).parents('table').length > 0 })).filter(p => p.t);
  // Algunas normas modificadoras no usan <blockquote>: el texto citado va en párrafos normales entre «…».
  // Se marca como citado todo lo que queda dentro de unas comillas abiertas al principio de un párrafo.
  let prof = 0;
  for (const p of ps) {
    if (p.bq || p.tabla) continue;
    if (p.c === 'articulo' && !p.t.startsWith('«')) prof = 0;
    const antes = prof;
    prof = Math.max(0, prof + (p.t.match(/«/g) || []).length - (p.t.match(/»/g) || []).length);
    if (antes > 0 || (p.t.startsWith('«') && (prof > 0 || /^«(Art[íi]culo \d|ANEXO|M[óo]dulo profesional)/i.test(p.t)))) p.bq = true;
  }
  const ref = (sel) => $(sel).toArray().map(e => ({ id: $(e).attr('referencia'), codigo: $(e).find('palabra').attr('codigo') || '', palabra: limpiaT($(e).find('palabra').text()), texto: limpiaT($(e).find('texto').text()) }));
  const f = m('fecha_publicacion');
  return {
    id: m('identificador'), titulo: m('titulo'), rango: m('rango'),
    fecha: /^\d{8}$/.test(f) ? `${f.slice(0, 4)}-${f.slice(4, 6)}-${f.slice(6)}` : null,
    diario: m('diario_numero') ? `BOE núm. ${m('diario_numero')}` : 'BOE',
    derogado: m('estatus_derogacion') === 'S', ps,
    anteriores: ref('analisis referencias anteriores anterior'), posteriores: ref('analisis referencias posteriores posterior'),
  };
}

// «Real Decreto 686/2010, de 20 de mayo, …» → «686/2010»
export const numeroRd = titulo => (titulo.match(/Real Decreto\s+(\d+\/\d{4})/i) || [])[1] || null;
export const nombreCorto = titulo => (titulo.match(/^(.*?\d+\/\d{4},? de \d+ de [a-záéíóú]+)/i) || titulo.match(/^(.*?\bde \d+ de [a-záéíóú]+ de \d{4})/i) || titulo.match(/^(.*?\d+\/\d{4})/) || [, titulo.slice(0, 120)])[1];

const codigo = c => (/^\d{2,3}$/.test(c) ? c.padStart(4, '0') : c.toUpperCase());
const RE_MOD = /^M[óo]dulo\s+profesional\s*:\s*(.+?)\.?(?:\s+(?:Equivalencia en cr[ée]ditos ECTS:\s*\d+\.?\s*)?C[óo]digo\s*:?\s*([A-Z]{0,3}\d{2,5})\.?)?$/i;
const RE_ANEXO = /^ANEXO\s+[IVXL]+(\s*[A-Z]\))?\.?$/i;

// Módulos profesionales de una lista de párrafos. todo=true: todos los párrafos cuentan como anexo
// (sección citada de una norma modificadora); si no, solo los que siguen a un encabezado de anexo.
export function modulosDe(ps, { todo = false } = {}) {
  const modulos = {};
  let actual = null, enAnexo = todo, enCita = false;
  const cierra = () => {
    if (actual?.codigo && !modulos[actual.codigo]) modulos[actual.codigo] = { nombre: actual.nombre.replace(/\.$/, ''), texto: actual.lineas.join('\n').trim() };
    actual = null;
  };
  for (const p of ps) {
    if (p.tabla) continue;
    let t = p.t.replace(/^«/, '').replace(/»\.?$/, '');
    if (!todo && p.bq !== enCita) { cierra(); enCita = p.bq; }
    if (p.c === 'anexo_num' || p.c === 'anexo' || RE_ANEXO.test(t)) { cierra(); enAnexo = true; continue; }
    if (!enAnexo && !enCita) continue;
    // «El módulo profesional 0483. Sistemas informáticos queda redactado como sigue:» no es la ficha.
    if (/^El m[óo]dulo profesional .* queda redactado/i.test(t)) { cierra(); continue; }
    const m = t.match(RE_MOD);
    if (m) { cierra(); actual = { nombre: m[1].trim(), codigo: m[2] ? codigo(m[2]) : null, lineas: [] }; continue; }
    if (!actual) continue;
    const c = !actual.codigo && t.match(/^C[óo]digo\s*:?\s*([A-Z]{0,3}\d{2,5})\b\.?\s*(.*)$/i);
    if (c) { actual.codigo = codigo(c[1]); if (c[2]) actual.lineas.push(c[2]); continue; }
    if (!actual.codigo && /^Equivalencia en cr[ée]ditos/i.test(t)) { actual.lineas.push(t); continue; }
    if (!actual.codigo && actual.lineas.length > 3) { actual = null; continue; }
    actual.lineas.push(t);
  }
  cierra();
  return modulos;
}

// Articulado de un real decreto (antes de los anexos y de la firma): [{ ref, num, titulo, texto }].
const RE_ART = /^«?((?:Artículo)\s+(\d+|único)(?:\s*(bis|ter|quater))?|Disposición\s+(?:adicional|transitoria|derogatoria|final)\s+[^.]{1,40}?)\.\s*(.*)$/i;
export function articulosDe(ps) {
  const out = [];
  let a = null;
  for (const p of ps) {
    if (p.bq || p.tabla) continue;
    if (/anexo_num|firma/.test(p.c) || RE_ANEXO.test(p.t)) break;
    const m = p.c === 'articulo' && p.t.match(RE_ART);
    if (m) { a = { ref: m[1], num: m[2] ? (m[2] + (m[3] ? ` ${m[3]}` : '')).toLowerCase() : null, titulo: m[4].replace(/\.$/, ''), texto: '' }; out.push(a); continue; }
    if (a) a.texto += (a.texto ? '\n' : '') + p.t;
  }
  return out;
}

// Artículos citados (sustituidos) dentro de una sección de una norma modificadora: «Artículo 5. Título. …»
export function articulosCitados(ps) {
  const out = [];
  let a = null;
  for (const p of ps) {
    if (!p.bq) { a = null; continue; }
    if (p.tabla) continue;
    const t = p.t.replace(/^«/, '');
    const m = t.match(RE_ART);
    if (m && m[2] && /^«?Art/.test(p.t) && (p.c === 'articulo' || /^«/.test(p.t))) {
      a = { ref: m[1], num: (m[2] + (m[3] ? ` ${m[3]}` : '')).toLowerCase(), titulo: m[4].replace(/»\.?$/, '').replace(/\.$/, ''), texto: '' }; out.push(a); continue;
    }
    if (a) a.texto += (a.texto ? '\n' : '') + t.replace(/»\.?$/, '');
  }
  return out;
}

// Secciones de una norma modificadora que afectan al real decreto `num` (p. ej. «686/2010»):
//  A) artículos o disposiciones cuyo encabezado lo nombra («Artículo segundo. Actualización del Real Decreto 686/2010…»);
//  B) normas de modificación general (RD 497-500/2024): el artículo primero reparte los reales decretos en grupos
//     («artículo primero.Dos.a)») y cada apartado de los demás artículos dice a qué grupo se aplica;
//  C) si la norma solo modifica ese real decreto, todo su cuerpo.
// Devuelve { modo, ps, anexo } con los párrafos de la sección y, en B, el anexo propio del título si lo hay.
export function seccionesPara(doc, num) {
  const ps = doc.ps;
  const nombra = t => new RegExp(`Real Decreto\\s+${num.replace('/', '\\/')}\\b`).test(t);
  const esCab = p => !p.bq && !p.tabla && p.c === 'articulo';
  // Anexo propio del título: encabezado (fuera de cita) que nombra el RD, seguido de párrafos citados.
  const anexo = [];
  for (let i = 0; i < ps.length; i++) {
    if (!ps[i].bq && /anexo/.test(ps[i].c) && nombra(ps[i].t) && i > 0) {
      for (let j = i + 1; j < ps.length && (ps[j].bq || ps[j].tabla); j++) anexo.push(ps[j]);
    }
  }
  const cabs = ps.map((p, i) => [p, i]).filter(([p]) => esCab(p));
  const A = [];
  cabs.forEach(([p, i], k) => {
    if (!nombra(p.t) || /^Art[íi]culo primero\. Objeto|^Disposici[óo]n derogatoria/i.test(p.t)) return;
    const fin = k + 1 < cabs.length ? cabs[k + 1][1] : ps.length;
    A.push(...ps.slice(i, fin).filter(q => !/anexo_num|firma/.test(q.c) || q.bq));
  });
  if (A.length) return { modo: 'A', ps: A, anexo };
  // B) grupos del artículo primero
  const i1 = cabs.findIndex(([p]) => /^Art[íi]culo primero/i.test(p.t));
  if (i1 >= 0) {
    const fin1 = i1 + 1 < cabs.length ? cabs[i1 + 1][1] : ps.length;
    let ap = null, letra = null, grupo = null;
    for (const p of ps.slice(cabs[i1][1] + 1, fin1)) {
      const a = p.t.match(/^(Uno|Dos|Tres|Cuatro|Cinco|Seis)\./); if (a) { ap = a[1]; letra = null; }
      const l = p.t.match(/^([a-h])\)\s/); if (l) letra = l[1];
      if (nombra(p.t)) { grupo = { ap, letra }; break; }
    }
    if (grupo?.ap) {
      const clave = `${grupo.ap}${grupo.letra ? `.${grupo.letra})` : ''}`;
      const reG = new RegExp(`art[íi]culo primero\\.?\\s*${grupo.ap}${grupo.letra ? `\\.?\\s*${grupo.letra}\\)` : '(?![.\\s]*[a-h]\\))'}`, 'i');
      const reCualquiera = /art[íi]culo primero\.?\s*(Uno|Dos|Tres|Cuatro|Cinco|Seis)/i;
      // «los reales decretos del artículo primero.Dos» (sin letra): todo el apartado, incluido el grupo del título.
      const reTodoAp = new RegExp(`art[íi]culo primero\\.?\\s*${grupo.ap}(?![.\\s]*[a-h]\\))`, 'i');
      const B = [];
      cabs.forEach(([p, i], k) => {
        if (k <= i1 || !/^Art[íi]culo/i.test(p.t)) return;
        // «Artículo noveno. Modificación del Real Decreto 1448/2018»: solo afecta a ese real decreto.
        if (/Real Decreto\s+\d+\/\d{4}/.test(p.t) && !nombra(p.t)) return;
        const fin = k + 1 < cabs.length ? cabs[k + 1][1] : ps.length;
        const cuerpo = ps.slice(i + 1, fin).filter(q => !/anexo_num|firma/.test(q.c) || q.bq);
        // Apartados «Uno. En los reales decretos a que hace referencia el artículo primero.Dos.a), …»
        const partes = []; let cur = null;
        for (const q of cuerpo) {
          if (!q.bq && /^(Uno|Dos|Tres|Cuatro|Cinco|Seis|Siete|Ocho|Nueve|Diez)\.\s/.test(q.t)) { cur = [q]; partes.push(cur); continue; }
          if (!cur) { cur = [q]; partes.push(cur); } else cur.push(q);
        }
        // Un apartado vale si es del grupo del título, si nombra su real decreto o si no se dirige a nadie en concreto
        // (ni a un grupo del artículo primero ni a otro real decreto: «Uno. En el Real Decreto 1685/2007, …»).
        const otroRd = cab => /^\S+\.\s+(En|Se modifica)\b[^.]{0,40}Real(es)? Decretos?\s+\d+\/\d{4}/.test(cab) && !nombra(cab);
        const elegidas = partes.filter(pt => { const cab = pt[0].t; return nombra(cab) || reG.test(cab) || reTodoAp.test(cab) || (!reCualquiera.test(cab) && !otroRd(cab)); });
        if (elegidas.length) B.push(p, ...elegidas.flat());
      });
      return { modo: 'B', ps: B, anexo, grupo: clave };
    }
  }
  if (nombra(doc.titulo) && (doc.titulo.match(/Real Decreto\s+\d+\/\d{4}/g) || []).length <= 2) return { modo: 'C', ps: ps.filter(q => !/firma/.test(q.c)), anexo };
  return { modo: null, ps: [], anexo };
}

// Busca `aguja` en `pajar` sin tener en cuenta espacios ni saltos de línea. Devuelve [inicio, fin] o null.
export function buscaFlexible(pajar, aguja) {
  const partes = aguja.trim().split(/\s+/).filter(Boolean).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!partes.length) return null;
  // Entre palabras puede haber guiones o viñetas de lista al empezar línea («– Ubicación…»).
  const m = new RegExp(partes.join('\\s+(?:[–•-]\\s+)?')).exec(pajar);
  return m ? [m.index, m.index + m[0].length] : null;
}

// Extrae del texto de una corrección de errores los pares «donde dice: «…», debe decir: «…»» con su contexto
// (página, anexo, módulo…). Las comillas pueden anidarse: se buscan equilibradas.
export function paresCorreccion(texto) {
  const out = [];
  const cierre = (s, i) => { // i apunta a «
    let n = 0;
    for (let k = i; k < s.length; k++) { if (s[k] === '«') n++; else if (s[k] === '»' && --n === 0) return k; }
    return -1;
  };
  const re = /donde\s+dice\s*:?\s*/gi;
  let m, desde = 0;
  while ((m = re.exec(texto))) {
    const a = texto.indexOf('«', m.index + m[0].length - 1);
    if (a < 0 || a - (m.index + m[0].length) > 3) continue;
    const b = cierre(texto, a); if (b < 0) break;
    const resto = texto.slice(b + 1, b + 40);
    const d = resto.match(/^[\s,.;]*debe\s+decir\s*:?\s*/i);
    if (!d) continue;
    const c = texto.indexOf('«', b + 1 + d[0].length - 1);
    if (c < 0 || c - (b + 1 + d[0].length) > 3) continue;
    const e = cierre(texto, c); if (e < 0) break;
    out.push({ contexto: texto.slice(desde, m.index).trim().split('\n').slice(-3).join(' ').slice(-400), dice: texto.slice(a + 1, b).trim(), debe: texto.slice(c + 1, e).trim() });
    desde = e + 1; re.lastIndex = e + 1;
  }
  return out;
}

const quitaPuntos = s => s.replace(/(\.\.\.|…)\s*$/, '').replace(/^\s*(\.\.\.|…)/, '').trim();

// Aplica un par donde dice/debe decir a un conjunto de textos { clave: texto }. Prioriza las claves que el
// contexto sugiere (código del módulo, número del artículo). Devuelve la clave corregida o null.
export function aplicaPar(textos, par, preferidas = []) {
  let dice = par.dice, debe = par.debe;
  if (/(\.\.\.|…)\s*$/.test(dice) && /(\.\.\.|…)\s*$/.test(debe)) { dice = quitaPuntos(dice); debe = quitaPuntos(debe); }
  if (/^\s*(\.\.\.|…)/.test(dice) && /^\s*(\.\.\.|…)/.test(debe)) { dice = quitaPuntos(dice); debe = quitaPuntos(debe); }
  // Encabezados de anexo citados en la corrección («ANEXO I Módulos profesionales …») no están en el texto del módulo.
  dice = dice.replace(/^«/, ''); debe = debe.replace(/^«/, '');
  if (dice.length < 3 || dice.replace(/\s+/g, ' ') === debe.replace(/\s+/g, ' ')) return null;
  const orden = [...new Set([...preferidas.filter(k => k in textos), ...Object.keys(textos)])];
  for (const k of orden) {
    // Una búsqueda corta solo vale en el módulo o artículo que señala el contexto.
    if (dice.length < 25 && !preferidas.includes(k)) continue;
    const r = buscaFlexible(textos[k], dice);
    if (r) {
      // Si la aguja es corta y aparece más de una vez, no se sabe cuál corregir.
      if (dice.length < 25 && buscaFlexible(textos[k].slice(r[1]), dice)) return null;
      textos[k] = textos[k].slice(0, r[0]) + debe.replace(/\n+/g, '\n') + textos[k].slice(r[1]);
      return k;
    }
  }
  return null;
}

// Pistas del contexto de una corrección: códigos de módulo y números de artículo.
export function pistas(contexto, modulos) {
  const p = [];
  for (const m of contexto.matchAll(/c[óo]digo\s*:?\s*(\d{3,4})/gi)) p.push(`m:${codigo(m[1])}`);
  for (const m of contexto.matchAll(/\b(\d{4})\.\s+[A-ZÁÉÍÓÚ]/g)) if (modulos[m[1]]) p.push(`m:${m[1]}`);
  for (const [c, mo] of Object.entries(modulos)) if (mo.nombre.length > 6 && nrm(contexto).includes(nrm(mo.nombre))) p.push(`m:${c}`);
  for (const m of contexto.matchAll(/art[íi]culo\s+(\d+)/gi)) p.push(`a:${m[1]}`);
  return [...new Set(p)];
}

// Diferencias línea a línea (para enseñar qué ha cambiado): [{ t, tipo: '='|'+'|'-' }].
export function diffLineas(a, b) {
  const A = a.split('\n'), B = b.split('\n');
  const n = A.length, m = B.length;
  if (n * m > 4e6) return null;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { out.push({ t: A[i], tipo: '=' }); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) out.push({ t: A[i++], tipo: '-' });
    else out.push({ t: B[j++], tipo: '+' });
  }
  while (i < n) out.push({ t: A[i++], tipo: '-' });
  while (j < m) out.push({ t: B[j++], tipo: '+' });
  return out;
}

// Palabras clave del nombre de un título para comprobar que un real decreto es el suyo.
export function claveTitulo(nombre) {
  return nrm(nombre)
    .replace(/^(master de formacion profesional|especialista|tecnico superior|tecnico|titulo profesional basico|curso de especializacion|programa especifico|ciclo formativo)( en| de)?\s+/, '')
    .replace(/\(.*?\)/g, '').replace(/[^a-z0-9ñ ]/g, ' ').split(' ').filter(w => w.length > 3 && !/^(para|como|desde|entre|sobre|tecnico|superior)$/.test(w));
}
export function rdEsDelTitulo(tituloRd, nombre) {
  const t = nrm(tituloRd);
  if (/formacion profesional basica|titulos profesionales basicos|profesional basico/.test(t) && /basic|programa especifico/.test(nrm(nombre))) return true;
  // Solo cuenta el título que el RD «establece», no los que modifica de paso («…, y se modifica el Real Decreto…»).
  const propio = t.split(/,? y se modifica|por el que se modifica/)[0];
  const ks = claveTitulo(nombre);
  return ks.length > 0 && ks.filter(k => propio.includes(k)).length >= Math.ceil(ks.length * 0.6);
}
