// Normativa docente: buscador sobre el texto literal de las normas y sus puntos clave.
{
const TEMAS={curriculo:"Currículo",evaluacion:"Evaluación",promocion:"Promoción y titulación",diversidad:"Atención a la diversidad",convivencia:"Convivencia",proteccion:"Protección del menor",centros:"Organización de centros",profesorado:"Profesorado",fp:"Formación Profesional",adultos:"Personas adultas",procedimiento:"Reclamaciones y plazos",calendario:"Calendario",admision:"Admisión y ratios"};
const EJ=["¿Con cuántas suspensas se promociona en ESO?","Título de Bachiller con una materia suspensa","¿Cuándo prescribe una conducta contraria?","Coordinador de bienestar y protección","Protocolo de acoso escolar","Plazo del recurso de alzada"];
const SIN={repetir:"permanecer",repite:"permanecer",repeticion:"permanecer",suspensa:"negativa",suspensas:"negativa",suspenso:"negativa",suspensos:"negativa",suspender:"negativa",aprobar:"superar",aprobado:"superar",expulsion:"suspension asistencia",expulsar:"suspension asistencia",sancion:"correcciones disciplinarias",sanciones:"correcciones disciplinarias",falta:"conductas",faltas:"conductas",nota:"calificaciones",notas:"calificaciones",bullying:"acoso",horas:"horario",jornada:"horario jornada",reclamar:"recurso",reclamacion:"recurso",dual:"empresa dual",practicas:"empresa",fct:"empresa",nee:"necesidades diversidad",pmar:"diversificacion"};
const STOP=new Set("el la los las de del en un una unos unas y o a al que se con por para cual cuales cuantas cuantos como cuando donde es son hay mi su sus lo le les si no mas ya muy esta este esto eso sera seran sobre entre".split(" "));
const N=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const raiz=w=>w.length<5?w:w.replace(/(aciones|amientos|imientos|ciones|mente|idades|idad|acion|cion|ando|iendo|ados|idos|adas|idas|ada|ido|ado|ida|es|s)$/,"")||w;
const toks=s=>N(s).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!STOP.has(w));
const st={amb:"Todos",eta:"Todas",tema:null,q:"",sel:null};
let ULT=null,D=[],A=[],IDX=new Map(),LEN=[],AVG=1;
const $=id=>document.getElementById(id);

function indexa(){A.forEach((a,i)=>{const ts=toks(`${a.r} ${a.t} ${a.t} ${a.x}`).map(raiz);LEN[i]=ts.length;const tf=new Map();ts.forEach(t=>tf.set(t,(tf.get(t)||0)+1));tf.forEach((c,t)=>{if(!IDX.has(t))IDX.set(t,[]);IDX.get(t).push([i,c])})});AVG=LEN.reduce((a,b)=>a+b,0)/(LEN.length||1)}
function terms(q){const out=[];toks(q).forEach(w=>{out.push(w);if(SIN[w])SIN[w].split(" ").forEach(x=>out.push(x))});return[...new Set(out)]}
function pasa(n){return n&&(st.amb==="Todos"||n.ambito===st.amb)&&(st.eta==="Todas"||n.etapas.includes(st.eta))&&(!st.tema||n.temas.includes(st.tema))}
const porId=id=>D.find(n=>n.id===id);

// BM25 sobre artículos literales.
function buscaArticulos(ts){const sc=new Map(),hit=new Map(),Nn=A.length;const keys=[...IDX.keys()];ts.map(raiz).forEach(t=>{const vis=new Set();(t.length>=5?keys.filter(k=>k.startsWith(t)):[t]).forEach(k=>{const post=IDX.get(k);if(!post)return;const idf=Math.log(1+(Nn-post.length+.5)/(post.length+.5));post.forEach(([i,c])=>{if(vis.has(i))return;vis.add(i);const s=idf*c*2.2/(c+1.2*(.25+.75*LEN[i]/AVG));sc.set(i,(sc.get(i)||0)+s);hit.set(i,(hit.get(i)||0)+1)})})});const k=new Set(ts.map(raiz)).size;return[...sc].filter(([i])=>pasa(porId(A[i].n))).map(([i,s])=>({a:A[i],s:s*(hit.get(i)/k)**1.5})).sort((x,y)=>y.s-x.s).slice(0,6)}
function buscaPuntos(ts){const rs=ts.map(raiz),hits=[];D.filter(pasa).forEach(n=>n.puntos.forEach((p,i)=>{const b=N(p.texto+" "+p.art);let s=0,h=0;rs.forEach(t=>{if(b.includes(t)){s+=2;h++}});if(h)hits.push({n,p,i,s:s*h/rs.length})}));return hits.sort((a,b)=>b.s-a.s).slice(0,4)}
function hl(text,ts){if(!ts.length)return E(text);const re=new RegExp("\\b("+ts.map(t=>raiz(t).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")[a-z]*","gi");const plain=N(text);let out="",last=0,m;while((m=re.exec(plain))){out+=E(text.slice(last,m.index))+"<mark>"+E(text.slice(m.index,m.index+m[0].length))+"</mark>";last=m.index+m[0].length;if(!m[0].length)re.lastIndex++}return out+E(text.slice(last))}
function extracto(x,ts,max=520){if(x.length<=max)return x;const p=N(x);let best=0;for(const t of ts.map(raiz)){const k=p.indexOf(t);if(k>=0){best=k;break}}const ini=Math.max(0,best-160);return(ini?"… ":"")+x.slice(ini,ini+max)+(ini+max<x.length?" …":"")}
function tags(n){return`<span class="tag ${n.ambito==="Estatal"?"est":"and"}">${n.ambito==="Estatal"?"BOE · Estatal":"BOJA · Andalucía"}</span>`+(n.estado==="tramitacion"?`<span class="tag tram">En tramitación, no vigente</span>`:"")+(n.texto?"":`<span class="tag pend">Sin texto literal aún</span>`)}

function render(){
const tc={};D.filter(n=>(st.amb==="Todos"||n.ambito===st.amb)&&(st.eta==="Todas"||n.etapas.includes(st.eta))).forEach(n=>n.temas.forEach(t=>tc[t]=(tc[t]||0)+1));
$("temas").innerHTML=`<button class="chip" data-t="" aria-pressed="${!st.tema}">Todos los temas</button>`+Object.keys(TEMAS).filter(t=>tc[t]).map(t=>`<button class="chip" data-t="${t}" aria-pressed="${st.tema===t}">${TEMAS[t]}<b>${tc[t]}</b></button>`).join("");
const ts=terms(st.q);let top=null;
if(ts.length){const ar=buscaArticulos(ts),pu=buscaPuntos(ts);ULT={q:st.q,ar,pu};top=(ar[0]&&ar[0].a.n)||(pu[0]&&pu[0].n.id);
$("ans").innerHTML=`<div class="answer"><h2>Lo que dice la norma sobre «${E(st.q)}»</h2>`+(ar.length?ar.map(h=>{const n=porId(h.a.n);return`<div class="hit"><div class="cite"><strong>${E(h.a.r)}${h.a.t?". "+E(h.a.t):""}</strong> · ${E(n.corto)}</div><p>${hl(extracto(h.a.x,ts),ts)}</p><div class="cite"><a href="${E(h.a.u)}" target="_blank" rel="noopener">Ver en el diario oficial</a><button data-id="${n.id}">Ficha de la norma</button>${tags(n)}</div></div>`}).join(""):"")+(pu.length?`<h3 class="sub">Puntos clave relacionados</h3>`+pu.map(h=>`<div class="hit pk"><p>${hl(h.p.texto,ts)}</p><div class="cite"><strong>${E(h.p.art)}</strong><button data-id="${h.n.id}" data-i="${h.i}">${E(h.n.corto)}</button></div></div>`).join(""):"")+(!ar.length&&!pu.length?`<p class="empty">No hay artículos que coincidan. Prueba con otras palabras o quita filtros.</p>`:"")+(window.ASISTENTE_URL&&(ar.length||pu.length)?`<div id="ia"><button class="go ia" id="iabtn" type="button">Redactar respuesta con IA</button></div>`:"")+`<p class="nota">Resultados del texto literal. Los puntos clave son resúmenes orientativos.</p></div>`;
}else $("ans").innerHTML="";
const L=D.filter(pasa);
$("lt").textContent=(st.tema?TEMAS[st.tema]:"Todas las normas")+` · ${L.length}`;
$("list").innerHTML=L.length?L.map(n=>`<li><button data-id="${n.id}"><strong>${E(n.corto)}</strong><small>${E(n.diario)}</small><div class="tags">${tags(n)}</div></button></li>`).join(""):`<li class="empty">Ninguna norma con estos filtros.</li>`;
if(!st.sel||!porId(st.sel))st.sel=top||(L[0]&&L[0].id);
ficha(ts);
}
function ficha(ts,focus){
const n=porId(st.sel);if(!n){$("ficha").innerHTML="";return}
document.querySelectorAll(".list button").forEach(b=>b.setAttribute("aria-current",b.dataset.id===n.id));
const arts=A.filter(a=>a.n===n.id);
$("ficha").innerHTML=`<div class="tags">${tags(n)}</div><h3>${E(n.corto)}</h3><p class="full">${E(n.titulo)}</p>`+(n.estado==="tramitacion"?`<p class="warn">Esta norma no está en vigor. Se incluye para seguir su tramitación.</p>`:"")+`<p class="meta">${E(n.resumen)}</p><p class="meta"><strong>Publicación:</strong> ${E(n.diario)}<br><strong>Etapas:</strong> ${n.etapas.map(E).join(", ")}`+(n.texto?`<br><strong>Texto:</strong> ${n.texto.articulos} artículos, ${n.texto.consolidado?"versión consolidada"+(n.texto.actualizado?" a "+E(String(n.texto.actualizado).slice(0,8).replace(/^(\d{4})(\d{2})(\d{2})$/,"$3/$2/$1")):""):"versión original publicada"}`:"")+`</p><a class="official" href="${E(n.enlace)}" target="_blank" rel="noopener">Ver texto oficial</a><h4>Puntos clave</h4>`+n.puntos.map((p,i)=>`<div class="pt${focus===i?" on":""}"><b>${E(p.art)}</b><p>${hl(p.texto,ts||[])}</p></div>`).join("")+(arts.length?`<details><summary>Índice de artículos (${arts.length})</summary>${arts.map(a=>`<div class="pt"><b><a href="${E(a.u)}" target="_blank" rel="noopener">${E(a.r)}</a></b><p>${E(a.t)}</p></div>`).join("")}</details>`:"");
}
document.addEventListener("click",e=>{const b=e.target.closest("button[data-id]");if(!b)return;st.sel=b.dataset.id;ficha(terms(st.q),b.dataset.i!==undefined?+b.dataset.i:undefined);if(innerWidth<=820)$("ficha").scrollIntoView({behavior:"smooth",block:"start"})});
$("temas").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;st.tema=b.dataset.t||null;render()});
$("f").addEventListener("submit",e=>{e.preventDefault();st.q=$("q").value;st.sel=null;render();try{history.replaceState(null,"",st.q?"#q="+encodeURIComponent(st.q):location.pathname)}catch{}});
$("q").addEventListener("input",()=>{if(!$("q").value.trim()){st.q="";st.sel=null;render()}});
$("ex").innerHTML=EJ.map(x=>`<button type="button">${E(x)}</button>`).join("");
$("ex").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$("q").value=b.textContent;$("f").requestSubmit()});
// Asistente IA: envía la pregunta y los fragmentos encontrados; la respuesta cita [n] y enlaza al fragmento.
async function pregunta(){const box=$("ia");if(!box||!ULT)return;const fr=[...ULT.ar.map(h=>{const n=porId(h.a.n);return{norma:n.corto,ref:h.a.r+(h.a.t?". "+h.a.t:""),texto:h.a.x,url:h.a.u,vigente:n.estado!=="tramitacion"}}),...ULT.pu.map(h=>({norma:h.n.corto,ref:h.p.art+" (resumen)",texto:h.p.texto,url:h.n.enlace,vigente:h.n.estado!=="tramitacion"}))].slice(0,8);
box.innerHTML='<p class="empty">Redactando respuesta con los artículos encontrados…</p>';
try{const r=await fetch(window.ASISTENTE_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pregunta:ULT.q,fragmentos:fr})});const j=await r.json();if(!r.ok||!j.respuesta)throw new Error(j.error||"El asistente no está disponible ahora mismo.");
const html=E(j.respuesta).replace(/\[(\d+)\]/g,(m,k)=>{const f=fr[+k-1];return f?`<a class="ref" href="${E(f.url)}" target="_blank" rel="noopener" title="${E(f.norma+" · "+f.ref)}">[${k}]</a>`:m}).replace(/\n+/g,"<br>");
box.innerHTML=`<div class="iaresp"><h3 class="sub">Respuesta redactada con IA a partir de los artículos de arriba</h3><p>${html}</p><ol class="fuentes">${fr.map(f=>`<li><a href="${E(f.url)}" target="_blank" rel="noopener">${E(f.norma)} · ${E(f.ref)}</a></li>`).join("")}</ol><p class="nota">Puede contener errores: comprueba siempre los artículos citados.</p></div>`}
catch(e){box.innerHTML=`<p class="warn">${E(e.message)}</p>`}}
document.addEventListener("click",e=>{if(e.target.id==="iabtn")pregunta()});
function seg(id,opts,key){const el=$(id);el.insertAdjacentHTML("beforeend",opts.map(o=>`<button class="chip" data-v="${o}" aria-pressed="${st[key]===o}">${o}</button>`).join(""));el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;st[key]=b.dataset.v;el.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));render()})}
seg("amb",["Todos","Estatal","Andalucía"],"amb");seg("eta",["Todas","ESO","Bachillerato","FP"],"eta");
const h=decodeURIComponent((location.hash.match(/^#q=(.*)$/)||[])[1]||"");if(h){$("q").value=h;st.q=h}
Promise.all([fetch("data/corpus.json").then(r=>r.json()),fetch("data/articulos.json").then(r=>r.ok?r.json():[]).catch(()=>[]),fetch("data/version.json").then(r=>r.json()).catch(()=>null)]).then(([d,a,v])=>{D=d;A=a;indexa();render();if(v)$("ver").textContent=`Datos generados el ${new Date(v.generado).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})}: ${v.normas} normas y ${v.articulos} artículos.`}).catch(()=>{$("list").innerHTML='<li class="empty">No se pudo cargar la normativa. Recarga la página.</li>'});
}
