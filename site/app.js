// Normativa docente: aplicación de una sola página (inicio, buscador, catálogo, lector de normas, guías y guardados).
{
"use strict";
// ---------- Datos fijos de la interfaz ----------
const TEMAS = {
  evaluacion: ["Evaluación", "Sesiones, criterios y calificaciones", "M4 5h16v14H4zM8 9h8M8 13h5"],
  promocion: ["Promoción y titulación", "Repetir, promocionar y obtener el título", "M12 3 2 8l10 5 10-5zM6 10.5V16c3 2.5 9 2.5 12 0v-5.5"],
  curriculo: ["Currículo", "Competencias, materias y saberes", "M5 4h11l3 3v13H5zM9 10h7M9 14h7M9 18h4"],
  diversidad: ["Atención a la diversidad", "NEAE, refuerzo y diversificación", "M8 8a3 3 0 1 0 0-.1M16 8a3 3 0 1 0 0-.1M3 20c0-3 2.5-5 5-5s5 2 5 5M11 20c0-3 2.5-5 5-5s5 2 5 5"],
  convivencia: ["Convivencia", "Normas, conductas y correcciones", "M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M9 10h.01M15 10h.01M8.5 15c2 2 5 2 7 0"],
  proteccion: ["Protección del menor", "LOPIVI, acoso y protocolos", "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"],
  centros: ["Organización de centros", "Plan de Centro y órganos", "M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"],
  profesorado: ["Profesorado", "Funciones, horario y permisos", "M12 12a4 4 0 1 0 0-.1M4 21c0-4 3.6-6 8-6s8 2 8 6"],
  fp: ["Formación Profesional", "Grados, empresa y evaluación", "M14 7l3-3 3 3-3 3zM4 20l9-9M7 17l-3 3"],
  admision: ["Admisión y ratios", "Escolarización y alumnos por aula", "M4 6h16M4 12h16M4 18h10"],
  procedimiento: ["Reclamaciones y plazos", "Recursos y cómputo de plazos", "M12 7v5l3 2M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0"],
  calendario: ["Calendario", "Curso y jornada escolar", "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4"],
  adultos: ["Personas adultas", "Bachillerato para adultos", "M12 6a3 3 0 1 0 0-.1M6 21v-4a6 6 0 0 1 12 0v4"],
};
const PERFILES = [
  ["Tutoría", ["¿Con cuántas materias suspensas se promociona en ESO?", "Título de Graduado en ESO", "Funciones de la tutoría", "Compromisos educativos con las familias", "Protocolo de acoso escolar"]],
  ["Jefatura de departamento", ["Competencias de los departamentos de coordinación didáctica", "Programaciones didácticas", "Criterios de evaluación", "Materias pendientes y programas de refuerzo", "Reclamación de calificaciones"]],
  ["Equipo directivo", ["Competencias de la dirección", "Plan de Centro", "Coordinador de bienestar y protección", "Número máximo de alumnos por unidad", "Calendario y jornada escolar"]],
  ["Profesorado de FP", ["Formación en empresa", "Evaluación de los módulos profesionales", "Convocatorias de los módulos", "Grado básico y título de ESO", "Cursos de especialización"]],
];
const GUIAS = [
  { id: "acoso", t: "Actuar ante un posible acoso escolar", para: "Profesorado, tutoría y equipo directivo", normas: ["o-convivencia", "lopivi"],
    pasos: [
      ["Comunicar los hechos", "Quien conozca o sospeche una situación de acoso lo pone en conocimiento del equipo directivo. La LOPIVI establece además un deber de comunicación para el personal de los centros.", "comunicación acoso escolar equipo directivo"],
      ["Reunión inicial y medidas de urgencia", "Dirección, tutoría y orientación analizan la información y adoptan medidas para proteger a la víctima y evitar nuevas agresiones.", "medidas urgencia acoso protección víctima"],
      ["Informar a las familias", "Se informa a las familias del alumnado implicado, con la debida reserva.", "acoso familias información"],
      ["Recoger información", "Se recaba información del alumnado, profesorado, familias y personal del centro, y se analiza.", "recogida información acoso"],
      ["Aplicar correcciones y comunicar", "Si se confirma, se aplican las correcciones o medidas disciplinarias y se informa a la comisión de convivencia y a la Inspección educativa.", "conductas gravemente perjudiciales medidas disciplinarias"],
      ["Plan de actuación y seguimiento", "Se definen medidas con la víctima, el alumnado agresor y los observadores, y se hace seguimiento. Interviene el coordinador o coordinadora de bienestar y protección.", "coordinador bienestar protección"],
    ] },
  { id: "conducta", t: "Corregir una conducta contraria a la convivencia", para: "Profesorado y jefatura de estudios", normas: ["d327", "o-convivencia"],
    pasos: [
      ["Calificar la conducta", "Distingue si es una conducta contraria a las normas de convivencia o gravemente perjudicial: cambian las correcciones posibles y quién las impone.", "conductas contrarias normas convivencia"],
      ["Comprobar la prescripción", "Las conductas contrarias prescriben a los 30 días naturales y las gravemente perjudiciales a los 60, sin contar los periodos vacacionales.", "prescripción conductas días naturales"],
      ["Elegir la corrección adecuada", "Para conductas contrarias, la suspensión del derecho de asistencia al centro es excepcional y como máximo de 3 días lectivos. Para las gravemente perjudiciales puede ser de más de 3 días lectivos e inferior a un mes.", "suspensión derecho asistencia días lectivos"],
      ["Dar audiencia", "Antes de imponer la corrección se da trámite de audiencia al alumno o alumna y, si es menor, a sus familias.", "trámite audiencia corrección alumnado"],
      ["Comunicar y registrar", "Se comunica por escrito a la familia y se registra en el sistema de gestión del centro.", "comunicación familias correcciones"],
      ["Atender reclamaciones", "La familia o el alumno pueden presentar reclamación contra la corrección en el plazo que fija el decreto.", "reclamaciones correcciones medidas disciplinarias"],
    ] },
  { id: "reclamacion", t: "Reclamación de calificaciones en ESO y Bachillerato", para: "Tutoría, departamentos y jefatura de estudios", normas: ["o-eso", "o-bach", "ley39"],
    pasos: [
      ["Aclaraciones", "El alumnado y sus familias pueden pedir aclaraciones al profesorado sobre las calificaciones y la decisión de promoción o titulación.", "aclaraciones calificaciones evaluación"],
      ["Solicitud de revisión en el centro", "Si persiste el desacuerdo, se presenta una solicitud de revisión ante la jefatura de estudios, que la traslada al departamento o al equipo docente.", "solicitud revisión calificación final"],
      ["Respuesta del centro", "El departamento o el equipo docente estudia la solicitud y el centro comunica por escrito la decisión razonada.", "revisión departamento equipo docente informe"],
      ["Reclamación ante la Delegación Territorial", "Si se mantiene el desacuerdo, se puede elevar reclamación a la Delegación Territorial, que resuelve con informe de la Inspección.", "reclamación delegación territorial inspección"],
      ["Recurso de alzada", "Contra la resolución de la Delegación cabe recurso de alzada. El plazo es de un mes si el acto es expreso.", "recurso de alzada plazo"],
    ] },
];
const EJEMPLOS = ["¿Con cuántas suspensas se promociona en ESO?", "Título de Bachiller con una materia suspensa", "¿Cuándo prescribe una conducta contraria?", "Coordinador de bienestar y protección"];
const SIN = { repetir: "permanecer", repite: "permanecer", repeticion: "permanecer", suspensa: "negativa", suspensas: "negativa", suspenso: "negativa", suspensos: "negativa", suspender: "negativa", aprobar: "superar", aprobado: "superar", expulsion: "suspension asistencia", expulsar: "suspension asistencia", sancion: "correcciones disciplinarias", sanciones: "correcciones disciplinarias", falta: "conductas", faltas: "conductas", nota: "calificaciones", notas: "calificaciones", bullying: "acoso", jornada: "horario jornada", reclamar: "reclamacion recurso", dual: "empresa dual", practicas: "empresa", fct: "empresa", nee: "necesidades diversidad", pmar: "diversificacion", ratio: "alumnos unidad", ratios: "alumnos unidad", director: "direccion", directora: "direccion" };
const STOP = new Set("el la los las de del en un una unos unas y o a al que se con por para cual cuales cuantas cuantos como cuando donde es son hay mi su sus lo le les si no mas ya muy esta este esto sera seran sobre entre".split(" "));

// ---------- Utilidades ----------
const $ = s => document.querySelector(s);
const N = s => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Raíz aproximada: quita sufijos comunes y corta a 7 letras (prescripción ≈ prescribirán).
const raiz = w => { if (w.length < 5) return w; const c = w.replace(/(aciones|amientos|imientos|ciones|mente|idades|idad|acion|cion|ando|iendo|ados|idos|adas|idas|ada|ido|ado|ida|es|s)$/, ""); return (c.length >= 4 ? c : w).slice(0, 7); };
const toks = s => N(s).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w));
const slug = r => N(r).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fecha8 = s => String(s || "").slice(0, 8).replace(/^(\d{4})(\d{2})(\d{2})$/, "$3/$2/$1");
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const I = { copy: "M9 9h11v11H9zM5 15V4h11", link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1", star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z", ext: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" };
function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 2200); }
async function copia(txt, ok) { try { await navigator.clipboard.writeText(txt); toast(ok); } catch { toast("No se pudo copiar"); } }
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

// ---------- Estado ----------
let D = [], A = [], IDX = new Map(), KEYS = [], LEN = [], AVG = 1, cargaA = null;
const porId = id => D.find(n => n.id === id);
const filtro = { amb: "Todos", eta: "Todas" };
let favs = store.get("nd-favs", []);

function indexa() {
  A.forEach((a, i) => {
    a.s = slug(a.r);
    const ts = toks(`${a.r} ${a.t} ${a.t} ${a.x} ${(a.m || []).map(m => m.nuevo || "").join(" ")}`).map(raiz); LEN[i] = ts.length;
    const tf = new Map(); ts.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
    tf.forEach((c, t) => { if (!IDX.has(t)) IDX.set(t, []); IDX.get(t).push([i, c]); });
  });
  KEYS = [...IDX.keys()]; AVG = LEN.reduce((a, b) => a + b, 0) / (LEN.length || 1);
}
function articulos() {
  if (!cargaA) cargaA = fetch("data/articulos.json").then(r => r.ok ? r.json() : []).catch(() => []).then(a => { A = a; indexa(); });
  return cargaA;
}
const terms = q => { const o = []; toks(q).forEach(w => { o.push(w); if (SIN[w]) o.push(...SIN[w].split(" ")); }); return [...new Set(o)]; };
const pasa = n => n && (filtro.amb === "Todos" || n.ambito === filtro.amb) && (filtro.eta === "Todas" || n.etapas.includes(filtro.eta));

function buscaArticulos(ts) {
  const sc = new Map(), hit = new Map(), Nn = A.length;
  ts.map(raiz).forEach(t => {
    const vis = new Set();
    (t.length >= 5 ? KEYS.filter(k => k.startsWith(t)) : [t]).forEach(k => {
      const post = IDX.get(k); if (!post) return;
      const idf = Math.log(1 + (Nn - post.length + .5) / (post.length + .5));
      post.forEach(([i, c]) => { if (vis.has(i)) return; vis.add(i); sc.set(i, (sc.get(i) || 0) + idf * c * 2.2 / (c + 1.2 * (.25 + .75 * LEN[i] / AVG))); hit.set(i, (hit.get(i) || 0) + 1); });
    });
  });
  const rs = [...new Set(ts.map(raiz))], k = rs.length;
  // Etapa mencionada en la pregunta: da prioridad a las normas de esa etapa.
  const et = ts.includes("eso") || ts.includes("secundaria") ? "ESO" : ts.some(t => t.startsWith("bachiller")) ? "Bachillerato" : ts.includes("fp") || ts.includes("ciclo") || ts.includes("ciclos") ? "FP" : null;
  return [...sc].filter(([i]) => pasa(porId(A[i].n))).map(([i, s]) => {
    const a = A[i], n = porId(a.n), tt = N(a.t);
    const enTitulo = rs.filter(r => tt.includes(r)).length;
    const fEt = et ? (n.etapas.includes(et) ? (n.etapas.length === 1 ? 1.5 : 1.1) : .6) : 1;
    return { a, s: (s + 1.5 * enTitulo) * (hit.get(i) / k) ** 1.5 * (n.estado === "tramitacion" ? .6 : 1) * (a.d ? .3 : 1) * fEt };
  }).sort((x, y) => y.s - x.s).slice(0, 8);
}
function buscaPuntos(ts) {
  const rs = ts.map(raiz), out = [];
  D.filter(pasa).forEach(n => n.puntos.forEach((p, i) => { const b = N(p.texto + " " + p.art); let h = 0; rs.forEach(t => { if (b.includes(t)) h++; }); if (h) out.push({ n, p, i, s: h / rs.length }); }));
  return out.sort((a, b) => b.s - a.s).slice(0, 4);
}
function hl(text, ts) {
  if (!ts.length) return E(text);
  const re = new RegExp("\\b(" + ts.map(t => raiz(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")[a-z]*", "gi");
  const plain = N(text); let out = "", last = 0, m;
  while ((m = re.exec(plain))) { out += E(text.slice(last, m.index)) + "<mark>" + E(text.slice(m.index, m.index + m[0].length)) + "</mark>"; last = m.index + m[0].length; if (!m[0].length) re.lastIndex++; }
  return out + E(text.slice(last));
}
function extracto(x, ts, max = 600) {
  if (x.length <= max) return x;
  const p = N(x); let best = 0;
  for (const t of ts.map(raiz)) { const k = p.indexOf(t); if (k >= 0) { best = k; break; } }
  const ini = Math.max(0, x.lastIndexOf("\n", best) + 1 > best - 250 ? x.lastIndexOf("\n", best) + 1 : best - 200);
  return (ini ? "… " : "") + x.slice(ini, ini + max) + (ini + max < x.length ? " …" : "");
}
const tags = n => `<span class="tag ${n.ambito === "Estatal" ? "est" : "and"}">${n.ambito === "Estatal" ? "BOE · Estatal" : "BOJA · Andalucía"}</span>` + (n.estado === "tramitacion" ? `<span class="tag tram">En tramitación, no vigente</span>` : "") + (n.texto ? "" : `<span class="tag pend">Sin texto literal aún</span>`);
const nombreCorto = n => (n.titulo.match(/^(.*?\d{4}(?:, de \d+ de [a-z]+(?: de \d{4})?)?)/i) || [, n.corto])[1];
const fechaES = f => f ? new Date(f + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) : "";
const vigenteDe = a => (a.m || []).find(m => m.vigente);
const pendientes = a => (a.m || []).filter(m => !m.vigente && m.tipo !== "correccion" && m.tipo !== "futuro");
const futuros = a => (a.m || []).filter(m => m.tipo === "futuro");
const cita = (n, a) => { const v = vigenteDe(a), p = pendientes(a); return `${a.r}${a.t ? ` («${a.t}»)` : ""} del ${nombreCorto(n)} (${n.diario})${v ? `, en la redacción dada por ${v.por}` : ""}${p.length ? `, modificado por ${p.map(m => m.por).join(" y ")}` : ""}. ${a.u}`; };
// Avisos de vigencia de un artículo: qué norma le dio la redacción actual, o qué norma lo modificó después
// cuando el texto mostrado es el original (normas que el BOE no consolida).
function estadoArt(a, ts = []) {
  let h = "";
  if (a.d) h += `<p class="aviso der"><b>Derogado o sin contenido.</b> Este artículo ya no está en vigor; se muestra por referencia.</p>`;
  for (const m of a.m || []) {
    const lk = m.enlace ? ` <a href="${E(m.enlace)}" target="_blank" rel="noopener">Ver ${m.vigente ? "la norma modificadora" : "la modificación"}</a>` : "";
    if (m.vigente) h += `<p class="aviso ok"><b>Redacción vigente</b> dada por ${E(m.por)}${m.desde ? `, en vigor desde el ${fechaES(m.desde)}` : ""}.${lk}</p>`;
    else if (m.tipo === "futuro") h += `<div class="aviso inf"><p><b>Cambiará el ${fechaES(m.desde)}:</b> ${E(m.por)} da a este artículo una nueva redacción que aún no está en vigor. Hasta esa fecha rige el texto de abajo.${lk}</p>${m.nuevo ? `<details><summary>Ver la redacción que entrará en vigor</summary><p class="txt nuevo">${hl(m.nuevo, ts)}</p></details>` : ""}</div>`;
    else if (m.tipo === "correccion") h += `<p class="aviso inf"><b>Corrección de errores</b> publicada en ${E(m.diario || "el diario oficial")}.${lk}</p>`;
    else h += `<div class="aviso mod"><p><b>${m.tipo === "deroga" ? "Derogado" : m.tipo === "añade" ? "Añadido" : "Modificado"} por ${E(m.por)}</b>${m.diario ? ` (${E(m.diario)})` : ""}${m.desde ? `, desde el ${fechaES(m.desde)}` : ""}. ${E(m.nota)}${lk}</p>${m.nuevo ? `<p class="nuevo-t">Redacción vigente según ${E(m.por)}:</p><p class="txt nuevo">${hl(m.nuevo, ts)}</p><p class="orig-t">Texto original publicado (ya no vigente en lo modificado):</p>` : `<p class="orig-t">El texto de abajo es el original publicado: comprueba la redacción vigente en la norma modificadora.</p>`}</div>`;
  }
  return h;
}
const marcaArt = a => (futuros(a).length ? `<span class="tag fut">Cambia el ${E(fecha8((futuros(a)[0].desde || "").replace(/-/g, "")))}</span>` : "") + (a.d ? `<span class="tag der">Derogado</span>` : pendientes(a).length ? `<span class="tag mod">Modificado después</span>` : vigenteDe(a) ? `<span class="tag ok" title="Redacción dada por ${E(vigenteDe(a).por)}">Redacción de ${E((vigenteDe(a).desde || "").slice(0, 4) || "reforma")}</span>` : "");
const enlace = (n, a) => `${location.origin}${location.pathname}#/norma/${n.id}/${a.s || slug(a.r)}`;
const esFav = (n, r) => favs.some(f => f.n === n && f.r === r);

function accionesArt(n, a) {
  return `<div class="acts">
    <a class="btn" href="${E(a.u)}" target="_blank" rel="noopener">${ico(I.ext)}Diario oficial</a>
    <button class="btn" data-act="cita" data-n="${n.id}" data-r="${E(a.r)}">${ico(I.copy)}Copiar cita</button>
    <button class="btn" data-act="link" data-n="${n.id}" data-r="${E(a.r)}">${ico(I.link)}Copiar enlace</button>
    <button class="btn" data-act="fav" data-n="${n.id}" data-r="${E(a.r)}" aria-pressed="${esFav(n.id, a.r)}">${ico(I.star)}${esFav(n.id, a.r) ? "Guardado" : "Guardar"}</button>
  </div>`;
}
const buscarHref = q => "#/buscar?q=" + encodeURIComponent(q);

// ---------- Vistas ----------
function vInicio() {
  const conTexto = D.filter(n => n.texto).length, nArt = D.reduce((s, n) => s + (n.texto?.articulos || 0), 0);
  const cuenta = t => D.filter(n => n.temas.includes(t)).length;
  return `<section class="hero">
    <div><h1>La normativa educativa, explicada y a mano</h1>
    <p class="lead">Pregunta lo que necesites y verás el artículo exacto que lo regula, con su enlace al BOE o al BOJA. Para el profesorado de ESO, Bachillerato y FP en Andalucía.</p>
    <div class="chips">${EJEMPLOS.map(e => `<a class="chip" href="${buscarHref(e)}">${E(e)}</a>`).join("")}</div></div>
    <div class="stats"><div class="stat"><b>${D.length}</b><span>normas</span></div><div class="stat"><b>${nArt.toLocaleString("es-ES")}</b><span>artículos literales</span></div><div class="stat"><b>${conTexto}</b><span>con texto oficial</span></div></div>
  </section>
  <h2>Explora por tema</h2>
  <div class="grid">${Object.entries(TEMAS).filter(([t]) => cuenta(t)).map(([t, [nom, desc, d]]) => `<a class="tema" href="#/tema/${t}"><span class="ic">${ico(d)}</span><span><b>${nom}</b><small>${desc} · ${cuenta(t)} ${cuenta(t) === 1 ? "norma" : "normas"}</small></span></a>`).join("")}</div>
  <h2>Preguntas frecuentes por perfil</h2>
  <div class="perfiles">${PERFILES.map(([p, qs]) => `<div class="perfil"><h3>${p}</h3><ul>${qs.map(q => `<li><a href="${buscarHref(q)}">${E(q)}</a></li>`).join("")}</ul></div>`).join("")}</div>
  <h2>Guías paso a paso</h2>
  <div class="grid">${GUIAS.map(g => `<a class="tema" href="#/guia/${g.id}"><span class="ic">${ico("M5 4h14v16H5zM9 9h6M9 13h6M9 17h3")}</span><span><b>${E(g.t)}</b><small>${E(g.para)}</small></span></a>`).join("")}</div>`;
}

function filtrosHtml() {
  const seg = (k, opts, lab) => `<div class="chips" data-filtro="${k}"><span>${lab}</span>${opts.map(o => `<button class="chip" data-v="${o}" aria-pressed="${filtro[k] === o}">${o}</button>`).join("")}</div>`;
  return `<div class="filters">${seg("amb", ["Todos", "Estatal", "Andalucía"], "Ámbito")}${seg("eta", ["Todas", "ESO", "Bachillerato", "FP"], "Etapa")}</div>`;
}

let ULT = null;
async function vBuscar(q) {
  $("#q").value = q;
  if (!A.length) { $("#main").innerHTML = `<p class="empty">Buscando en el texto de las normas…</p>`; await articulos(); }
  const ts = terms(q), ar = ts.length ? buscaArticulos(ts) : [], pu = ts.length ? buscaPuntos(ts) : [];
  ULT = { q, ar, pu };
  const normasRel = [...new Set([...ar.map(h => h.a.n), ...pu.map(h => h.n.id)])].slice(0, 6).map(porId);
  return `<p class="crumbs"><a href="#/">Inicio</a> › Búsqueda</p><h1>${E(q)}</h1>${filtrosHtml()}
  <div class="layout"><section>
    ${ar.length ? ar.map(h => { const n = porId(h.a.n); return `<article class="hit"><div class="head"><span class="ref">${E(h.a.r)}${h.a.t ? ". " + E(h.a.t) : ""}</span><span class="norma"><a href="#/norma/${n.id}/${h.a.s}">${E(n.corto)}</a></span></div><div class="tags">${tags(n)}${marcaArt(h.a)}</div>${estadoArt(h.a, ts)}<p class="txt">${hl(extracto(h.a.x, ts), ts)}</p>${accionesArt(n, h.a)}</article>`; }).join("") : `<p class="empty">No hay artículos que coincidan. Prueba con otras palabras o quita filtros.</p>`}
  </section><aside class="side">
    ${window.ASISTENTE_URL && (ar.length || pu.length) ? `<div class="ia" id="ia"><h3>Respuesta redactada con IA</h3><p class="nota">Redacta una respuesta con los artículos encontrados y los cita.</p><button class="btn pri" id="iabtn" type="button">Redactar respuesta</button></div>` : ""}
    ${pu.length ? `<h3>Puntos clave relacionados</h3>${pu.map(h => `<div class="pk"><b>${E(h.p.art)}</b> · <a href="#/norma/${h.n.id}">${E(h.n.corto)}</a><p>${hl(h.p.texto, ts)}</p></div>`).join("")}<p class="nota">Los puntos clave son resúmenes orientativos.</p>` : ""}
    ${normasRel.length ? `<h3 style="margin-top:18px">Normas relacionadas</h3><ul class="list">${normasRel.map(n => `<li><a href="#/norma/${n.id}"><strong>${E(n.corto)}</strong><small>${E(n.diario)}</small></a></li>`).join("")}</ul>` : ""}
  </aside></div>`;
}

function vNormas(tema) {
  const L = D.filter(pasa).filter(n => !tema || n.temas.includes(tema));
  const t = tema && TEMAS[tema];
  const puntos = tema ? L.flatMap(n => n.puntos.filter(p => p.temas.includes(tema)).map(p => ({ n, p }))) : [];
  return `<p class="crumbs"><a href="#/">Inicio</a> › ${t ? `<a href="#/normas">Normas</a> › ${t[0]}` : "Normas"}</p>
  <h1>${t ? t[0] : "Todas las normas"}</h1><p class="lead">${t ? t[1] + "." : "Catálogo de normativa estatal y andaluza incluida en la herramienta."}</p>${filtrosHtml()}
  ${puntos.length ? `<details class="puntosd" open><summary>Lo esencial sobre ${t[0].toLowerCase()} (${puntos.length} puntos clave)</summary><div class="puntos">${puntos.map(({ n, p }) => `<div><b>${E(p.art)} · <a href="#/norma/${n.id}">${E(n.corto)}</a></b><p>${E(p.texto)}</p></div>`).join("")}</div></details><h2>Normas</h2>` : ""}
  <ul class="list">${L.map(n => `<li><a href="#/norma/${n.id}"><strong>${E(n.corto)}</strong><small>${E(n.diario)}${n.texto ? ` · ${n.texto.articulos} artículos` : ""}</small><span class="tags">${tags(n)}</span></a></li>`).join("") || `<li class="empty">Ninguna norma con estos filtros.</li>`}</ul>`;
}

async function vNorma(id, art) {
  const n = porId(id); if (!n) return `<h1>Norma no encontrada</h1><p><a href="#/normas">Volver al catálogo</a></p>`;
  if (n.texto && !A.length) { $("#main").innerHTML = `<p class="empty">Cargando el texto de la norma…</p>`; await articulos(); }
  const arts = A.filter(a => a.n === id);
  return `<p class="crumbs"><a href="#/">Inicio</a> › <a href="#/normas">Normas</a> › ${E(n.corto)}</p>
  <div class="tags">${tags(n)}</div><h1>${E(n.corto)}</h1><p class="lead">${E(n.titulo)}</p>
  ${n.estado === "tramitacion" ? `<p class="warn">Esta norma no está en vigor. Se incluye para seguir su tramitación.</p>` : ""}
  <div class="meta"><div><b>Publicación</b>${E(n.diario)}</div><div><b>Etapas</b>${n.etapas.map(E).join(", ")}</div><div><b>Texto</b>${n.texto ? `${n.texto.articulos} artículos · ${n.texto.consolidado ? `consolidado${n.texto.actualizado ? " a " + fecha8(n.texto.actualizado) : ""}, con todas sus modificaciones` : "versión original publicada"}` : "Solo resumen por ahora"}</div><div><b>Fuente oficial</b><a href="${E(n.enlace)}" target="_blank" rel="noopener">Abrir en el diario oficial</a></div></div>
  <p>${E(n.resumen)}</p>
  ${historialHtml(n, arts)}
  <details class="puntosd" ${arts.length ? "" : "open"}><summary>Puntos clave (${n.puntos.length})</summary><div class="puntos">${n.puntos.map(p => `<div><b>${E(p.art)}</b><p>${E(p.texto)}</p></div>`).join("")}</div></details>
  ${arts.length ? `<div class="reader"><nav class="toc" aria-label="Índice de la norma"><input id="filt" class="field" type="search" placeholder="Buscar en esta norma" aria-label="Buscar en esta norma"><ol id="tocl">${arts.map(a => `<li><a href="#/norma/${id}/${a.s}" data-s="${a.s}"${a.d ? ' class="tder"' : pendientes(a).length ? ' class="tmod"' : ""}>${E(a.r)}${a.t ? ` <small>${E(a.t)}</small>` : ""}</a></li>`).join("")}</ol></nav>
  <div id="arts">${arts.map(a => `<section class="art" id="a-${a.s}" data-s="${a.s}"><h3>${E(a.r)}${a.t ? ` <small>${E(a.t)}</small>` : ""} ${marcaArt(a)}</h3>${estadoArt(a)}<p class="txt">${E(a.x)}</p>${accionesArt(n, a)}</section>`).join("")}</div></div>` : ""}`;
}

// Cambios de la norma: en las del BOE vienen del análisis oficial; en las andaluzas, del registro de la herramienta.
function historialHtml(n, arts) {
  const h = n.historial || [], mods = n.modifica || [];
  const conRed = arts.filter(a => vigenteDe(a)).length, pend = arts.filter(a => pendientes(a).length).length, der = arts.filter(a => a.d).length;
  let resumen = "";
  if (n.texto?.consolidado) resumen = `El texto que ves es el <b>vigente</b>: el BOE lo actualiza con cada reforma.${conRed ? ` ${conRed} artículos tienen una redacción posterior a la original, y en cada uno se indica qué norma se la dio.` : ""}${der ? ` ${der} están derogados o sin contenido.` : ""}`;
  else if (h.some(c => c.tipo !== "correccion")) resumen = `<b>Atención:</b> esta norma ha sido modificada y el diario oficial no publica un texto consolidado. Se muestra el texto original${pend ? ` y se avisa en ${pend === 1 ? "el artículo afectado" : `los ${pend} artículos afectados`}${arts.some(a => (a.m || []).some(m => m.nuevo)) ? ", con la nueva redacción cuando se ha podido extraer" : ""}` : ""}.`;
  else if (n.texto && n.ambito !== "Estatal") resumen = `No consta en la herramienta ninguna modificación de esta norma. El texto es el original publicado en el BOJA.`;
  if (!resumen && !h.length && !mods.length) return "";
  const fila = c => `<li><b>${E(c.tipo.charAt(0).toUpperCase() + c.tipo.slice(1))}</b>${c.por ? ` por ${c.por_id && porId(c.por_id) ? `<a href="#/norma/${c.por_id}">${E(c.por)}</a>` : E(c.por)}` : ""}${c.texto ? `: ${E(c.texto)}` : ""}${c.diario ? ` <small>${E(c.diario)}</small>` : ""}${c.desde ? ` <small>· desde el ${fechaES(c.desde)}</small>` : ""}${c.enlace ? ` <a href="${E(c.enlace)}" target="_blank" rel="noopener">Ver</a>` : ""}${c.verificado === false ? ` <small class="sinv">(pendiente de contrastar con el diario oficial)</small>` : ""}</li>`;
  return `<section class="hist"><h2>Vigencia y modificaciones</h2><p>${resumen}</p>
  ${h.length ? `<details ${h.length <= 6 ? "open" : ""}><summary>Cambios posteriores a la publicación (${h.length})</summary><ul>${h.map(fila).join("")}</ul></details>` : ""}
  ${mods.length ? `<p><b>Esta norma modifica:</b> ${mods.map(m => `<a href="#/norma/${m.norma}">${E(porId(m.norma)?.corto || m.norma)}</a>${m.arts.length ? ` (${E(m.arts.join(", "))})` : ""}`).join("; ")}</p>` : ""}</section>`;
}

function vGuias() {
  return `<p class="crumbs"><a href="#/">Inicio</a> › Guías</p><h1>Guías paso a paso</h1><p class="lead">Procedimientos habituales explicados en pasos, con enlace a los artículos que los regulan.</p>
  <div class="grid">${GUIAS.map(g => `<a class="tema" href="#/guia/${g.id}"><span class="ic">${ico("M5 4h14v16H5zM9 9h6M9 13h6M9 17h3")}</span><span><b>${E(g.t)}</b><small>${E(g.para)}</small></span></a>`).join("")}</div>`;
}
function vGuia(id) {
  const g = GUIAS.find(x => x.id === id); if (!g) return vGuias();
  return `<p class="crumbs"><a href="#/">Inicio</a> › <a href="#/guias">Guías</a> › ${E(g.t)}</p><h1>${E(g.t)}</h1><p class="lead">Para: ${E(g.para)}.</p>
  <p class="warn">Guía orientativa. Comprueba cada paso en los artículos enlazados y en los protocolos vigentes de tu centro.</p>
  <ol class="pasos" style="margin-top:22px">${g.pasos.map(([t, d, q]) => `<li><b>${E(t)}</b><p>${E(d)}</p><a href="${buscarHref(q)}">Ver lo que dice la norma</a></li>`).join("")}</ol>
  <h2>Normas de referencia</h2><ul class="list">${g.normas.map(porId).filter(Boolean).map(n => `<li><a href="#/norma/${n.id}"><strong>${E(n.corto)}</strong><small>${E(n.diario)}</small><span class="tags">${tags(n)}</span></a></li>`).join("")}</ul>`;
}

async function vFavoritos() {
  if (favs.length && !A.length) await articulos();
  return `<p class="crumbs"><a href="#/">Inicio</a> › Guardados</p><h1>Artículos guardados</h1><p class="lead">Se guardan solo en este navegador. Puedes añadir una nota a cada uno.</p>
  ${favs.length ? favs.map((f, i) => { const n = porId(f.n), a = A.find(x => x.n === f.n && x.r === f.r); if (!n) return ""; return `<article class="hit fav"><div class="head"><span class="ref">${E(f.r)}${a?.t ? ". " + E(a.t) : ""}</span><span class="norma"><a href="#/norma/${n.id}/${slug(f.r)}">${E(n.corto)}</a></span></div>${a ? `<div class="tags">${marcaArt(a)}</div>${estadoArt(a)}` : ""}${a ? `<p class="txt">${E(extracto(a.x, [], 400))}</p>` : ""}<label class="nota" for="nota${i}">Tu nota</label><textarea id="nota${i}" data-nota="${i}" placeholder="Por ejemplo: aplicar en la sesión de evaluación de junio">${E(f.nota || "")}</textarea>${a ? accionesArt(n, a) : ""}</article>`; }).join("") : `<p class="empty">Aún no has guardado ningún artículo. Pulsa «Guardar» en cualquier artículo para tenerlo aquí.</p>`}`;
}

// ---------- Router ----------
async function ruta() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, qs] = h.split("?");
  const p = path.split("/").filter(Boolean).map(decodeURIComponent);
  const params = new URLSearchParams(qs || "");
  let html, nav = "inicio", art = null;
  if (!p.length) html = vInicio();
  else if (p[0] === "buscar") { html = await vBuscar(params.get("q") || ""); nav = ""; }
  else if (p[0] === "normas") { html = vNormas(); nav = "normas"; }
  else if (p[0] === "tema") { html = vNormas(p[1]); nav = "normas"; }
  else if (p[0] === "norma") { html = await vNorma(p[1]); nav = "normas"; art = p[2]; }
  else if (p[0] === "guias") { html = vGuias(); nav = "guias"; }
  else if (p[0] === "guia") { html = vGuia(p[1]); nav = "guias"; }
  else if (p[0] === "favoritos") { html = await vFavoritos(); nav = "favoritos"; }
  else html = vInicio();
  $("#main").innerHTML = html;
  document.querySelectorAll("[data-nav]").forEach(a => { if (a.dataset.nav === nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (p[0] !== "buscar") $("#q").value = "";
  const tit = { normas: "Normas", guias: "Guías", favoritos: "Guardados" }[nav];
  document.title = (p[0] === "buscar" ? params.get("q") + " · " : p[0] === "norma" && porId(p[1]) ? porId(p[1]).corto + " · " : tit ? tit + " · " : "") + "Normativa docente";
  if (art) { const el = document.getElementById("a-" + art); if (el) { el.classList.add("target"); el.scrollIntoView({ block: "start" }); document.querySelector(`.toc a[data-s="${art}"]`)?.classList.add("on"); } }
  else window.scrollTo(0, 0);
  pintaFavs();
}
function pintaFavs() { const c = $("#nfav"); c.hidden = !favs.length; c.textContent = favs.length; }

// ---------- Eventos ----------
$("#f").addEventListener("submit", e => { e.preventDefault(); const q = $("#q").value.trim(); if (q) location.hash = buscarHref(q); });
document.addEventListener("click", e => {
  const f = e.target.closest("[data-filtro] button");
  if (f) { filtro[f.closest("[data-filtro]").dataset.filtro] = f.dataset.v; ruta(); return; }
  const b = e.target.closest("[data-act]");
  if (b) {
    const n = porId(b.dataset.n), a = A.find(x => x.n === b.dataset.n && x.r === b.dataset.r) || { r: b.dataset.r, t: "", u: n.enlace, s: slug(b.dataset.r) };
    if (b.dataset.act === "cita") copia(cita(n, a), "Cita copiada");
    if (b.dataset.act === "link") copia(enlace(n, a), "Enlace copiado");
    if (b.dataset.act === "fav") {
      if (esFav(n.id, a.r)) favs = favs.filter(x => !(x.n === n.id && x.r === a.r)); else favs.unshift({ n: n.id, r: a.r, nota: "" });
      store.set("nd-favs", favs); const on = esFav(n.id, a.r);
      b.setAttribute("aria-pressed", on); b.innerHTML = ico(I.star) + (on ? "Guardado" : "Guardar"); toast(on ? "Guardado en tus artículos" : "Quitado de guardados"); pintaFavs();
    }
    return;
  }
  if (e.target.id === "iabtn") pregunta();
  const t = e.target.closest(".toc a");
  if (t && location.hash.endsWith("/" + t.dataset.s)) { e.preventDefault(); ruta(); }
});
document.addEventListener("input", e => {
  if (e.target.id === "filt") {
    const ts = toks(e.target.value).map(raiz);
    document.querySelectorAll("#arts .art").forEach(s => { const ok = !ts.length || ts.every(t => N(s.textContent).includes(t)); s.hidden = !ok; const l = document.querySelector(`.toc a[data-s="${s.dataset.s}"]`); if (l) l.parentElement.hidden = !ok; });
  }
  if (e.target.dataset.nota !== undefined) { favs[+e.target.dataset.nota].nota = e.target.value; store.set("nd-favs", favs); }
});
window.addEventListener("hashchange", ruta);

// Asistente IA: envía la pregunta y los fragmentos encontrados; la respuesta cita [n].
// Cada fragmento lleva su estado de vigencia para que la respuesta use la redacción vigente y avise de los cambios.
function estadoParaIA(a) {
  const out = [];
  if (a.d) out.push("DEROGADO: este artículo ya no está en vigor.");
  const v = vigenteDe(a); if (v) out.push(`Texto vigente en la redacción dada por ${v.por}${v.desde ? ` (en vigor desde ${v.desde})` : ""}.`);
  for (const m of futuros(a)) out.push(`CAMBIO PREVISTO: desde ${m.desde} regirá una nueva redacción dada por ${m.por}; el texto incluido es el vigente HOY.`);
  for (const m of pendientes(a)) out.push(`MODIFICADO por ${m.por}${m.diario ? `, ${m.diario}` : ""}${m.desde ? `, desde ${m.desde}` : ""}${m.nota ? `: ${m.nota}` : ""}. ${m.nuevo ? "Se incluye la redacción vigente y después el texto original." : "El texto incluido es el ORIGINAL y puede no estar vigente en lo modificado."}`);
  return out.join(" ");
}
function textoParaIA(a) {
  const nuevos = pendientes(a).filter(m => m.nuevo);
  return nuevos.length ? nuevos.map(m => `REDACCIÓN VIGENTE (${m.por}): ${m.nuevo}`).join("\n") + `\nTEXTO ORIGINAL (sustituido en lo modificado): ${a.x}` : a.x;
}
async function pregunta() {
  const box = $("#ia"); if (!box || !ULT) return;
  const fr = [...ULT.ar.map(h => { const n = porId(h.a.n); return { norma: n.corto, ref: h.a.r + (h.a.t ? ". " + h.a.t : ""), texto: textoParaIA(h.a), estado: estadoParaIA(h.a), url: h.a.u, vigente: n.estado !== "tramitacion" }; }), ...ULT.pu.map(h => ({ norma: h.n.corto, ref: h.p.art + " (resumen)", texto: h.p.texto, url: h.n.enlace, vigente: h.n.estado !== "tramitacion" }))].slice(0, 8);
  box.innerHTML = `<h3>Respuesta redactada con IA</h3><p class="nota">Redactando con los artículos encontrados…</p>`;
  try {
    const r = await fetch(window.ASISTENTE_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pregunta: ULT.q, fragmentos: fr }) });
    const j = await r.json(); if (!r.ok || !j.respuesta) throw new Error(j.error || "El asistente no está disponible ahora mismo.");
    const html = E(j.respuesta).replace(/\[(\d+)\]/g, (m, k) => { const f = fr[+k - 1]; return f ? `<a class="cita" href="${E(f.url)}" target="_blank" rel="noopener" title="${E(f.norma + " · " + f.ref)}">[${k}]</a>` : m; }).replace(/\n+/g, "<br>");
    box.innerHTML = `<h3>Respuesta redactada con IA</h3><p>${html}</p><ol>${fr.map(f => `<li><a href="${E(f.url)}" target="_blank" rel="noopener">${E(f.norma)} · ${E(f.ref)}</a></li>`).join("")}</ol><p class="nota">Puede contener errores: comprueba siempre los artículos citados.</p>`;
  } catch (e) { box.innerHTML = `<h3>Respuesta redactada con IA</h3><p class="warn">${E(e.message)}</p>`; }
}

// ---------- Arranque ----------
Promise.all([fetch("data/corpus.json").then(r => r.json()), fetch("data/version.json").then(r => r.json()).catch(() => null)])
  .then(([d, v]) => {
    D = d; ruta(); articulos();
    if (v) $("#ver").textContent = `Datos actualizados el ${new Date(v.generado).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}: ${v.normas} normas y ${v.articulos.toLocaleString("es-ES")} artículos.`;
  })
  .catch(() => { $("#main").innerHTML = `<p class="empty">No se pudo cargar la normativa. Recarga la página.</p>`; });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
