// Asistente de normativa docente.
// Recibe una pregunta y los artículos que ha encontrado el buscador de la web,
// y redacta una respuesta en lenguaje natural usando SOLO esos artículos, citándolos.
const SISTEMA = `Eres un asistente para docentes de ESO, Bachillerato y FP en Andalucía.
Responde en español, de forma clara y breve (máximo 220 palabras; hasta 320 si la pregunta pide una lista).
Usa EXCLUSIVAMENTE los fragmentos de normativa numerados que se te dan. No uses conocimientos propios.
Cita cada afirmación con el número del fragmento entre corchetes, por ejemplo [1] o [2][3].
Puede haber preguntas de seguimiento: responde a la última pregunta, usa la conversación solo como contexto y cita únicamente los fragmentos del último mensaje.
Antes de responder, lee TODOS los fragmentos: la respuesta puede estar repartida entre varios (por ejemplo, ESO en una norma y Bachillerato en otra), y en un fragmento largo puede estar en una línea de una lista. «[…]» indica texto omitido del artículo.
Cuando la norma distinga casos (grado de parentesco, etapa, curso, tipo de conducta, modalidad…), identifica primero qué caso corresponde a la pregunta (por ejemplo, el padre o la madre son primer grado de consanguinidad) y da la cifra de ese caso; menciona los demás solo si ayudan.
Si la pregunta pide enumerar (materias, plazos, requisitos, funciones…), da la lista completa con todos los elementos que aparezcan en los fragmentos, uno por línea con guion, e indica para cada uno dónde se sitúa (etapa, curso, carácter: común, de modalidad, opcional u optativa) y su cita. Si hay norma estatal y andaluza, cita las dos cuando digan lo mismo y da prioridad al detalle de la andaluza.
Si los fragmentos no bastan para responder, dilo claramente y sugiere qué norma consultar. No inventes plazos, cifras ni artículos.
Si un fragmento procede de una norma en tramitación, advierte de que no está en vigor. Si procede de una norma derogada, dilo y nombra la norma que la deroga.
Cada fragmento puede traer una línea «Vigencia». Tenla siempre en cuenta:
- Si dice que el texto está en la redacción dada por otra norma, responde con ese texto y menciona la norma que le dio la redacción (por ejemplo: «según el art. 28 de la LOE, en la redacción de la LOMLOE»).
- Si incluye una REDACCIÓN VIGENTE y un TEXTO ORIGINAL, usa solo la redacción vigente y di qué norma la modificó y desde cuándo.
- Si dice que el texto es el ORIGINAL y que fue modificado sin incluir la nueva redacción, no presentes ese texto como vigente: avisa de la modificación, nombra la norma modificadora y recomienda consultarla.
- Si un artículo está DEROGADO, no lo uses como norma vigente y dilo.
- Si incluye una REDACCIÓN QUE REGIRÁ DESDE una fecha futura, da el dato vigente hoy y añade en la misma frase el que regirá y desde cuándo.
- Si una norma es SOLO SUPLETORIA EN ANDALUCÍA, no la uses cuando otro fragmento (normalmente andaluz) regule lo preguntado.
Al usar un artículo con línea «Vigencia», nombra en la misma frase la norma que lo modificó (por ejemplo: «según el art. 91 del Decreto 327/2010, modificado por el Decreto 483/2026»). No escribas una sección final de actualizaciones: la web la añade sola.`;

const MAX_FRAG = 10, MAX_CHARS = 2400;

function cors(origen, permitido) {
  const ok = origen && (origen === permitido || origen.startsWith('http://localhost'));
  return {
    'Access-Control-Allow-Origin': ok ? origen : permitido,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}
const json = (obj, status, h) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...h } });

export default {
  async fetch(req, env) {
    const h = cors(req.headers.get('Origin'), env.ORIGEN);
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    if (req.method !== 'POST') return json({ error: 'Usa POST' }, 405, h);

    const ip = req.headers.get('CF-Connecting-IP') || 'anon';
    if (env.LIMITE) {
      const { success } = await env.LIMITE.limit({ key: ip });
      if (!success) return json({ error: 'Demasiadas preguntas seguidas. Espera un minuto.' }, 429, h);
    }

    let datos;
    try { datos = await req.json(); } catch { return json({ error: 'Petición no válida' }, 400, h); }
    const pregunta = String(datos.pregunta || '').slice(0, 400).trim();
    const frags = Array.isArray(datos.fragmentos) ? datos.fragmentos.slice(0, MAX_FRAG) : [];
    if (!pregunta || !frags.length) return json({ error: 'Faltan la pregunta o los fragmentos' }, 400, h);

    const contexto = frags.map((f, i) =>
      `[${i + 1}] ${String(f.norma || '').slice(0, 200)} · ${String(f.ref || '').slice(0, 120)}${f.vigente === false ? (f.derogada ? ' (NORMA DEROGADA, NO VIGENTE)' : ' (EN TRAMITACIÓN, NO VIGENTE)') : ''}${f.estado ? `\nVigencia: ${String(f.estado).slice(0, 600)}` : ''}\n${String(f.texto || '').slice(0, MAX_CHARS)}`
    ).join('\n\n');

    // Preguntas de seguimiento: turnos anteriores de la conversación (sin fragmentos, que van solo en el turno actual).
    const historial = (Array.isArray(datos.historial) ? datos.historial.slice(-3) : []).flatMap(t => [
      { role: 'user', content: String(t.pregunta || '').slice(0, 400) },
      { role: 'assistant', content: String(t.respuesta || '').slice(0, 1000) },
    ]).filter(m => m.content);
    const mensajes = [
      { role: 'system', content: SISTEMA },
      ...historial,
      { role: 'user', content: `Fragmentos de normativa:\n\n${contexto}\n\n${historial.length ? 'Pregunta de seguimiento del docente (ten en cuenta la conversación anterior, pero apóyate solo en estos fragmentos y cítalos con su número): ' : 'Pregunta del docente: '}${pregunta}` },
    ];
    let ultimoError = '';
    // Modelo principal y, si falla por algo distinto del cupo, el de reserva.
    for (const modelo of [env.MODELO, env.MODELO_RESERVA].filter(Boolean)) {
      try {
        // Gemma 4 razona antes de responder y ese razonamiento consume tokens: se desactiva para que la respuesta no salga cortada.
        const r = await env.AI.run(modelo, { messages: mensajes, max_tokens: 1100, max_completion_tokens: 1100, temperature: 0.2, chat_template_kwargs: { enable_thinking: false } });
        const texto = (r && (r.response || r.result?.response || r.choices?.[0]?.message?.content)) || '';
        const limpio = String(texto).replace(/<think>[\s\S]*?<\/think>/g, '').trim();
        if (limpio) return json({ respuesta: limpio }, 200, h);
        ultimoError = 'respuesta vacía';
      } catch (e) {
        ultimoError = String(e && e.message || e);
        if (/4006|neurons|quota|daily/i.test(ultimoError)) {
          return json({ error: 'Se ha agotado el cupo gratuito de hoy del asistente. El buscador sigue funcionando; el cupo se renueva cada noche a la 1:00 (2:00 en horario de verano).' }, 503, h);
        }
      }
    }
    console.log('Error del asistente:', ultimoError);
    return json({ error: 'El asistente no está disponible ahora mismo.' }, 502, h);
  },
};
