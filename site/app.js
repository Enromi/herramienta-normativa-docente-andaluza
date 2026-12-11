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
  { id: "acoso", t: "Actuar ante un posible acoso escolar", para: "Profesorado, tutoría y equipo directivo", normas: ["o-convivencia", "lopivi"], claves: ["acoso", "bullying", "ciberacoso", "agresion"],
    pasos: [
      ["Comunicar los hechos", "Quien conozca o sospeche una situación de acoso lo pone en conocimiento del equipo directivo. La LOPIVI establece además un deber de comunicación para el personal de los centros.", "comunicación acoso escolar equipo directivo"],
      ["Reunión inicial y medidas de urgencia", "Dirección, tutoría y orientación analizan la información y adoptan medidas para proteger a la víctima y evitar nuevas agresiones.", "medidas urgencia acoso protección víctima"],
      ["Informar a las familias", "Se informa a las familias del alumnado implicado, con la debida reserva.", "acoso familias información"],
      ["Recoger información", "Se recaba información del alumnado, profesorado, familias y personal del centro, y se analiza.", "recogida información acoso"],
      ["Aplicar correcciones y comunicar", "Si se confirma, se aplican las correcciones o medidas disciplinarias y se informa a la comisión de convivencia y a la Inspección educativa.", "conductas gravemente perjudiciales medidas disciplinarias"],
      ["Plan de actuación y seguimiento", "Se definen medidas con la víctima, el alumnado agresor y los observadores, y se hace seguimiento. Interviene el coordinador o coordinadora de bienestar y protección.", "coordinador bienestar protección"],
    ] },
  { id: "conducta", t: "Corregir una conducta contraria a la convivencia", para: "Profesorado y jefatura de estudios", normas: ["d327", "o-convivencia"], claves: ["conducta", "conductas", "expulsion", "sancion", "correccion", "parte", "convivencia", "prescripcion"],
    pasos: [
      ["Calificar la conducta", "Distingue si es una conducta contraria a las normas de convivencia o gravemente perjudicial: cambian las correcciones posibles y quién las impone.", "conductas contrarias normas convivencia"],
      ["Comprobar la prescripción", "Las conductas contrarias prescriben a los 30 días naturales y las gravemente perjudiciales a los 60, sin contar los periodos vacacionales.", "prescripción conductas días naturales"],
      ["Elegir la corrección adecuada", "Para conductas contrarias, la suspensión del derecho de asistencia al centro es excepcional y como máximo de 3 días lectivos. Para las gravemente perjudiciales puede ser de más de 3 días lectivos e inferior a un mes.", "suspensión derecho asistencia días lectivos"],
      ["Dar audiencia", "Antes de imponer la corrección se da trámite de audiencia al alumno o alumna y, si es menor, a sus familias.", "trámite audiencia corrección alumnado"],
      ["Comunicar y registrar", "Se comunica por escrito a la familia y se registra en el sistema de gestión del centro.", "comunicación familias correcciones"],
      ["Atender reclamaciones", "La familia o el alumno pueden presentar reclamación contra la corrección en el plazo que fija el decreto.", "reclamaciones correcciones medidas disciplinarias"],
    ] },
  { id: "reclamacion", t: "Reclamación de calificaciones en ESO y Bachillerato", para: "Tutoría, departamentos y jefatura de estudios", normas: ["o-eso", "o-bach", "ley39"], claves: ["reclamacion", "reclamar", "revision", "nota", "notas", "calificacion", "calificaciones"],
    pasos: [
      ["Aclaraciones", "El alumnado y sus familias pueden pedir aclaraciones al profesorado sobre las calificaciones y la decisión de promoción o titulación.", "aclaraciones calificaciones evaluación"],
      ["Solicitud de revisión en el centro", "Si persiste el desacuerdo, se presenta una solicitud de revisión ante la jefatura de estudios, que la traslada al departamento o al equipo docente.", "solicitud revisión calificación final"],
      ["Respuesta del centro", "El departamento o el equipo docente estudia la solicitud y el centro comunica por escrito la decisión razonada.", "revisión departamento equipo docente informe"],
      ["Reclamación ante la Delegación Territorial", "Si se mantiene el desacuerdo, se puede elevar reclamación a la Delegación Territorial, que resuelve con informe de la Inspección.", "reclamación delegación territorial inspección"],
      ["Recurso de alzada", "Contra la resolución de la Delegación cabe recurso de alzada. El plazo es de un mes si el acto es expreso.", "recurso de alzada plazo"],
    ] },
  { id: "evaluacion-eso", t: "Sesión de evaluación final y promoción en ESO", para: "Tutoría y equipos docentes", normas: ["loe", "rd217", "d102", "o-eso"], claves: ["evaluacion", "promocion", "promocionar", "repetir", "permanecer", "suspensas", "sesion"],
    pasos: [
      ["Evaluar con los criterios", "La evaluación en ESO es continua, formativa e integradora, y se hace con los criterios de evaluación de cada materia. Cada docente aporta su valoración.", "evaluación continua formativa integradora criterios"],
      ["Celebrar la sesión de evaluación", "El equipo docente, coordinado por la tutoría, se reúne en la sesión de evaluación. Las decisiones se toman de forma colegiada.", "sesión de evaluación equipo docente tutor"],
      ["Decidir la promoción", "Promociona quien supera todas las materias o tiene evaluación negativa en una o dos. Con más materias no superadas, el equipo docente puede decidir la promoción si considera que no impide seguir con éxito el curso siguiente.", "promoción equipo docente materias no superadas"],
      ["Valorar la permanencia", "Repetir es una medida excepcional: una sola vez en el mismo curso y dos veces como máximo en la enseñanza obligatoria, después de agotar las medidas de refuerzo.", "permanecer mismo curso una sola vez dos veces máximo"],
      ["Planes de refuerzo", "Quien promociona sin superar todas las materias sigue un plan de refuerzo, y quien repite un plan específico personalizado.", "plan de refuerzo materias no superadas plan específico personalizado"],
      ["Consejo orientador e información a las familias", "Al final de cada curso se entrega a las familias un consejo orientador con la propuesta de itinerario. Las familias pueden pedir aclaraciones y revisión.", "consejo orientador familias final de curso"],
    ] },
  { id: "titulo-eso", t: "Obtener el título de Graduado en ESO", para: "Tutoría, equipos docentes y orientación", normas: ["loe", "rd217", "o-eso"], claves: ["titulo", "graduado", "titular", "titulacion", "eso"],
    pasos: [
      ["Criterio para titular", "Obtiene el título quien, a juicio del equipo docente, ha adquirido las competencias establecidas y alcanzado los objetivos de la etapa. La decisión es colegiada.", "título graduado educación secundaria obligatoria competencias objetivos equipo docente"],
      ["Diversificación curricular", "El alumnado de los programas de diversificación curricular obtiene el título si supera todos los ámbitos y materias del programa o si el equipo docente así lo decide.", "diversificación curricular título"],
      ["Grado básico", "Quien supera un ciclo formativo de grado básico obtiene también el título de Graduado en ESO.", "grado básico título graduado educación secundaria"],
      ["Sin título al terminar", "Quien acaba la etapa sin título recibe una certificación oficial con los años cursados y el nivel de competencias. Puede obtenerlo después mediante pruebas o actividades personalizadas.", "certificación oficial años cursados pruebas actividades personalizadas"],
      ["Personas adultas", "Las personas mayores de 18 años pueden obtener el título en educación de adultos o mediante pruebas libres.", "personas adultas pruebas título graduado"],
    ] },
  { id: "bachillerato", t: "Promoción y título de Bachillerato", para: "Tutoría de Bachillerato y jefatura de estudios", normas: ["rd243", "d103", "o-bach"], claves: ["bachillerato", "bachiller", "titulo", "promocion"],
    pasos: [
      ["Promocionar a segundo", "Se pasa de primero a segundo con todas las materias superadas o con evaluación negativa en dos como máximo. Las materias pendientes se recuperan con actividades de recuperación.", "promoción primero segundo bachillerato dos materias"],
      ["Prueba extraordinaria", "Quien no supera alguna materia en la evaluación ordinaria puede presentarse a las pruebas extraordinarias en las fechas que fije el calendario.", "pruebas extraordinarias bachillerato"],
      ["Título con todas superadas", "Obtiene el título de Bachiller quien supera todas las materias de los dos cursos.", "título de bachiller evaluación positiva todas las materias"],
      ["Título con una materia suspensa", "Excepcionalmente, el equipo docente puede decidir el título con una materia no superada si se cumplen todas las condiciones: que el equipo docente considere alcanzados los objetivos, que no haya inasistencia continuada y no justificada, que se haya presentado a las pruebas y que la media de todas las materias sea igual o superior a cinco.", "título bachiller una materia excepcionalmente condiciones media cinco"],
      ["Permanencia", "Se puede permanecer cursando Bachillerato en régimen ordinario cuatro años como máximo.", "permanencia bachillerato cuatro años"],
    ] },
  { id: "neae", t: "Atender a un alumno o alumna con necesidades específicas (NEAE)", para: "Tutoría, orientación y equipo docente", normas: ["inst-neae", "d102", "o-eso", "loe"], claves: ["neae", "nee", "diversidad", "adaptacion", "adaptaciones", "altas", "dislexia", "tdah", "orientacion"],
    pasos: [
      ["Detectar indicios", "La tutoría, el equipo docente o la familia pueden detectar indicios de necesidades específicas. Se analizan en una reunión del equipo docente con orientación.", "detección necesidades específicas apoyo educativo indicios"],
      ["Aplicar primero medidas generales", "Antes de derivar se aplican medidas generales de atención a la diversidad (refuerzo, organización flexible, metodologías) y se valora su efecto.", "medidas generales atención a la diversidad"],
      ["Evaluación psicopedagógica", "Si las medidas no bastan, se solicita la evaluación psicopedagógica al departamento o equipo de orientación, con información a la familia.", "evaluación psicopedagógica orientación"],
      ["Medidas específicas", "Según el informe, se aplican medidas específicas: adaptaciones curriculares, programas específicos, flexibilización para altas capacidades o apoyo de profesorado especialista.", "adaptación curricular medidas específicas altas capacidades"],
      ["Evaluar con las adaptaciones", "El alumnado con adaptaciones se evalúa según lo previsto en ellas. Las adaptaciones curriculares significativas toman como referencia los criterios fijados en la propia adaptación.", "evaluación alumnado necesidades educativas especiales adaptaciones"],
      ["Registrar y revisar", "Las medidas y el informe se registran en el sistema de gestión del centro y se revisan periódicamente con la familia.", "seguimiento medidas atención diversidad familias"],
    ] },
  { id: "proteccion", t: "Comunicar una situación de riesgo o violencia hacia un menor", para: "Todo el personal del centro", normas: ["lopivi"], claves: ["proteccion", "maltrato", "violencia", "riesgo", "menor", "bienestar", "abuso"],
    pasos: [
      ["Deber de comunicar", "Toda persona que trabaje en un centro educativo y tenga indicios de violencia sobre un niño, niña o adolescente debe comunicarlo de inmediato.", "deber de comunicación cualificado violencia menores"],
      ["Avisar al coordinador o coordinadora de bienestar", "Cada centro tiene un coordinador o coordinadora de bienestar y protección, que recibe la comunicación y activa los protocolos.", "coordinador bienestar protección funciones"],
      ["Activar el protocolo", "Los centros aplican protocolos de actuación frente al acoso, el abuso, la violencia de género, el suicidio o la autolesión, entre otros.", "protocolos de actuación centros educativos"],
      ["Comunicar a otras instituciones", "Según la gravedad, se comunica a los servicios sociales, a las fuerzas y cuerpos de seguridad, a la Fiscalía o a la autoridad judicial.", "comunicación servicios sociales fiscalía violencia"],
      ["Proteger y acompañar", "Se adoptan medidas para proteger al menor y evitar la revictimización, con reserva y respeto a su intimidad.", "protección menor intimidad medidas"],
    ] },
  { id: "moviles", t: "Uso del teléfono móvil en el centro", para: "Equipo directivo y profesorado", normas: ["inst-moviles", "d327", "o-convivencia"], claves: ["movil", "moviles", "telefono", "telefonos", "dispositivos"],
    pasos: [
      ["Qué establece la instrucción", "La Instrucción de 4 de diciembre de 2023 regula el uso de los teléfonos móviles en los centros docentes andaluces durante la jornada escolar, incluido el recreo, con excepciones para usos pedagógicos autorizados y necesidades justificadas del alumnado.", "teléfonos móviles centros jornada escolar"],
      ["Recogerlo en las normas del centro", "El centro concreta las normas de uso y las medidas ante su incumplimiento en su Plan de Convivencia y en el Reglamento de Organización y Funcionamiento.", "normas de convivencia plan de convivencia reglamento organización funcionamiento"],
      ["Actuar ante un incumplimiento", "El uso indebido puede tratarse como conducta contraria a las normas de convivencia, con las correcciones y el procedimiento previstos en el decreto.", "conductas contrarias normas convivencia correcciones"],
      ["Informar a las familias", "Conviene informar a las familias al inicio del curso de las normas y de cómo se devuelve el dispositivo si se retira.", "información familias normas convivencia"],
    ] },
  { id: "admision", t: "Proceso de admisión del alumnado", para: "Equipo directivo y secretaría", normas: ["d21-2020", "o-admision"], claves: ["admision", "escolarizacion", "matricula", "plazas", "baremo", "ratio", "ratios"],
    pasos: [
      ["Oferta de plazas", "El centro informa de las plazas vacantes, que se calculan con el número de unidades y el máximo de alumnos por unidad que fija cada año la Dirección General.", "oferta plazas escolares vacantes unidades"],
      ["Solicitudes", "Las familias presentan una única solicitud en el plazo ordinario, con el centro elegido en primer lugar y otros por orden de preferencia.", "solicitud admisión plazo"],
      ["Baremo", "Si hay más solicitudes que plazas, se aplican los criterios de prioridad: hermanos en el centro, proximidad del domicilio o del trabajo, renta, discapacidad, familia numerosa o monoparental, entre otros.", "criterios de admisión baremo hermanos domicilio"],
      ["Listas y alegaciones", "Se publica la relación provisional baremada, se abre plazo de alegaciones y se resuelve, con sorteo para deshacer empates.", "relación provisional alegaciones sorteo"],
      ["Adjudicación y matrícula", "Se publica la resolución y el alumnado admitido formaliza la matrícula. Quien no obtiene plaza es reubicado por la comisión de garantías.", "adjudicación matrícula comisión garantías"],
      ["Recursos", "Contra la resolución cabe recurso de alzada o reclamación ante la persona titular de la Delegación Territorial, según el tipo de centro.", "recurso alzada admisión delegación territorial"],
    ] },
  { id: "plazos", t: "Contar plazos y recurrir una decisión administrativa", para: "Equipo directivo, profesorado y familias", normas: ["ley39"], claves: ["plazo", "plazos", "recurso", "alzada", "habiles", "reposicion", "silencio"],
    pasos: [
      ["Días hábiles", "Cuando un plazo se fija en días, son hábiles salvo que se diga otra cosa: se excluyen los sábados, los domingos y los festivos.", "plazos días hábiles sábados domingos festivos"],
      ["Plazos en meses", "Los plazos en meses se cuentan de fecha a fecha desde el día siguiente a la notificación. Si el último día es inhábil, se pasa al primer día hábil siguiente.", "plazos meses fecha a fecha notificación"],
      ["Recurso de alzada", "Contra las resoluciones que no ponen fin a la vía administrativa cabe recurso de alzada ante el órgano superior. El plazo es de un mes si el acto es expreso.", "recurso de alzada plazo un mes"],
      ["Recurso potestativo de reposición", "Contra los actos que ponen fin a la vía administrativa se puede interponer recurso de reposición en el plazo de un mes, o acudir directamente a los tribunales.", "recurso potestativo reposición"],
      ["Silencio administrativo", "Si la Administración no resuelve en plazo, la ley establece cuándo se entiende estimada o desestimada la solicitud.", "silencio administrativo plazo resolver"],
    ] },
  { id: "fp-empresa", t: "Organizar la formación en empresa en FP", para: "Profesorado de FP y jefatura de departamento", normas: ["lo3-2022", "rd659", "d147", "o-fp-eval"], claves: ["empresa", "dual", "practicas", "fct", "fp", "formacion"],
    pasos: [
      ["Carácter dual", "Toda la FP es dual: una parte de la formación se hace en la empresa u organismo equiparado, en régimen general o intensivo según su duración.", "formación profesional dual general intensiva"],
      ["Plan de formación", "Para cada estudiante se elabora un plan de formación con los resultados de aprendizaje que se trabajarán en la empresa.", "plan de formación resultados de aprendizaje empresa"],
      ["Acuerdo con la empresa", "El centro formaliza un acuerdo o convenio con la empresa, y se designan un tutor o tutora dual en el centro y otro en la empresa.", "tutor dual empresa centro acuerdo"],
      ["Seguimiento", "La tutoría del centro y la de la empresa coordinan el seguimiento periódico de la estancia.", "seguimiento formación empresa tutoría"],
      ["Evaluación", "La evaluación de los módulos tiene en cuenta la valoración de la empresa, y la decisión corresponde al profesorado del centro.", "evaluación módulos profesionales empresa valoración"],
    ] },
];
const EJEMPLOS = ["¿Con cuántas suspensas se promociona en ESO?", "Título de Bachiller con una materia suspensa", "¿Cuándo prescribe una conducta contraria?", "¿Cuántas veces se puede repetir?", "Uso del móvil en el instituto", "Plazo del recurso de alzada"];
const SIN = { repetir: "permanecer permanencia", repite: "permanecer", repeticion: "permanencia permanecer", veces: "vez", suspensa: "negativa superada", suspensas: "negativa superadas", suspenso: "negativa superada", suspensos: "negativa superadas", suspender: "negativa superar", suspenas: "negativa superadas", aprobar: "superar", aprobado: "superar", expulsion: "suspension asistencia", expulsar: "suspension asistencia", sancion: "correcciones disciplinarias", sanciones: "correcciones disciplinarias", falta: "conductas", faltas: "conductas", nota: "calificaciones", notas: "calificaciones", bullying: "acoso", jornada: "horario jornada", reclamar: "reclamacion recurso", dual: "empresa dual", practicas: "empresa", fct: "empresa", nee: "necesidades diversidad", pmar: "diversificacion", ratio: "alumnos unidad", ratios: "alumnos unidad", director: "direccion", directora: "direccion", repetidor: "permanecer", pendiente: "pendientes refuerzo", pendientes: "refuerzo", movil: "moviles telefonos", moviles: "telefonos", acosar: "acoso", ciberacoso: "acoso", expediente: "procedimiento", graduado: "titulo graduado", titular: "titulo", titulacion: "titulo", examen: "pruebas evaluacion", examenes: "pruebas evaluacion", recuperacion: "extraordinaria recuperacion", septiembre: "extraordinaria", junio: "ordinaria final", horario: "horario lectivo", guardia: "guardias horario", guardias: "horario", baja: "licencias permisos", permiso: "permisos licencias", vacaciones: "permisos", matricula: "admision matricula", plazas: "admision plazas", colegio: "centro", instituto: "institutos centro", padres: "familias", madres: "familias", tutor: "tutoria tutores", tutora: "tutoria tutores", orientador: "orientacion", adaptacion: "adaptaciones curriculares", adaptaciones: "curriculares", altas: "altas capacidades", dislexia: "dificultades aprendizaje", tdah: "necesidades especificas", empresa: "empresa formacion", erasmus: "movilidad", optativa: "optativas materias", optativas: "materias", ambitos: "ambito diversificacion", programacion: "programaciones didacticas", programaciones: "didacticas", recurso: "recurso alzada", plazo: "plazos", plazos: "plazo", clase: "unidad aula", clases: "unidades aula", aula: "unidad", profesor: "profesorado", profesores: "profesorado", profesora: "profesorado", alumnos: "alumnado", alumno: "alumnado", pedir: "soliciten solicitar", piden: "soliciten solicitar", pide: "solicite solicitar", academia: "actividades privadas compatibilidad", academias: "actividades privadas compatibilidad", compatibilizar: "compatibilidad", incompatibilidad: "compatibilidad incompatibilidades", incompatibilidades: "compatibilidad", pluriempleo: "compatibilidad segundo puesto", trabajar: "actividad" };
const STOP = new Set("el la los las de del en un una unos unas y o a al que se con por para cual cuales cuantas cuantos cuanto cuanta como cuando donde es son hay mi mis su sus lo le les si no mas ya muy esta este esto estos estas ese esa sera seran sobre entre puede pueden puedo podria tengo tiene tienen debo debe deben hacer hago hace quiero saber dice dicen algun alguna algunos todo toda todos ser estar pasa ocurre tambien segun norma normativa ley relacionada relacionadas relacionado relacionados relativa relativas relativo relativos referente referentes respecto dime decir explica explicame indica indicame existen existe todas aparece aparecen numero".split(" "));

// ---------- Utilidades ----------
const $ = s => document.querySelector(s);
const N = s => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Raíz aproximada: quita sufijos comunes y corta a 7 letras (prescripción ≈ prescribirán).
// El género también se iguala en palabras largas: «público» ≈ «públicas», «privado» ≈ «privadas» (no en las cortas: plazo ≠ plaza).
const raiz = w => { if (w.length < 5) return w; let c = w.replace(/(aciones|amientos|imientos|ciones|mente|idades|idad|acion|cion|ando|iendo|ados|idos|adas|idas|ada|ido|ado|ida|es|s)$/, ""); if (c.length >= 6) c = c.replace(/[oa]$/, ""); return (c.length >= 4 ? c : w).slice(0, 7); };
const toks = s => N(s).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w));
const slug = r => N(r).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fecha8 = s => String(s || "").slice(0, 8).replace(/^(\d{4})(\d{2})(\d{2})$/, "$3/$2/$1");
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const I = { copy: "M9 9h11v11H9zM5 15V4h11", link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1", star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z", ext: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" };
function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 2200); }
async function copia(txt, ok) { try { await navigator.clipboard.writeText(txt); toast(ok); } catch { toast("No se pudo copiar"); } }
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

// ---------- Estado ----------
let D = [], A = [], IDX = new Map(), KEYS = [], LEN = [], AVG = 1, cargaA = null, MAT = [];
const porId = id => D.find(n => n.id === id);
const filtro = { amb: "Todos", eta: "Todas", q: "", orden: store.get("nd-orden", "catalogo") };
// Orden del catálogo de normas. «catalogo» es el orden en que están en data/normas.json (primero las normas básicas);
// los demás desempatan con ese mismo orden (sort estable), así la LOE va antes que otras leyes orgánicas.
const RANGO = { "Ley orgánica": 0, "Ley": 1, "Real decreto legislativo": 1.5, "Real decreto": 2, "Decreto": 3, "Orden": 4, "Instrucción": 5, "Proyecto de ley": 8, "Proyecto de orden": 9 };
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
// Fecha de la norma: la de su título («de 8 de marzo de 2017») o, si no la tiene, la de publicación en el diario.
function fechaNorma(n) {
  if (n._f !== undefined) return n._f;
  const m = N(n.titulo).match(/de (\d{1,2}) de ([a-z]+) de (\d{4})/), d = (n.diario || "").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return n._f = m && MESES.includes(m[2]) ? +m[3] * 1e4 + (MESES.indexOf(m[2]) + 1) * 100 + +m[1] : d ? +d[3] * 1e4 + +d[2] * 100 + +d[1] : 0;
}
const ORDENES = {
  catalogo: ["Recomendado", null],
  jerarquia: ["Jerarquía normativa", (a, b) => (RANGO[a.rango] ?? 7) - (RANGO[b.rango] ?? 7) || (a.ambito === "Estatal" ? 0 : 1) - (b.ambito === "Estatal" ? 0 : 1)],
  recientes: ["Más recientes", (a, b) => fechaNorma(b) - fechaNorma(a)],
  antiguas: ["Más antiguas", (a, b) => fechaNorma(a) - fechaNorma(b)],
  ambito: ["Ámbito (estatal, andaluza)", (a, b) => (a.ambito === "Estatal" ? 0 : 1) - (b.ambito === "Estatal" ? 0 : 1) || (RANGO[a.rango] ?? 7) - (RANGO[b.rango] ?? 7)],
  alfabetico: ["Alfabético", (a, b) => a.corto.localeCompare(b.corto, "es", { numeric: true })],
};
let favs = store.get("nd-favs", []);

function indexa() {
  A.forEach((a, i) => {
    a.s = slug(a.r);
    const ts = toks(`${a.r} ${a.t} ${a.t} ${a.x} ${(a.m || []).map(m => m.nuevo || "").join(" ")}`).map(raiz); LEN[i] = ts.length;
    const tf = new Map(); ts.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
    tf.forEach((c, t) => { if (!IDX.has(t)) IDX.set(t, []); IDX.get(t).push([i, c]); });
  });
  CLAVES_CACHE.clear(); KEYS = [...IDX.keys()]; AVG = LEN.reduce((a, b) => a + b, 0) / (LEN.length || 1);
}
function articulos() {
  if (!cargaA) cargaA = Promise.all([
    fetch("data/articulos.json").then(r => r.ok ? r.json() : []).catch(() => []),
    fetch("data/materias.json").then(r => r.ok ? r.json() : []).catch(() => []),
  ]).then(([a, m]) => { A = a; indexa(); MAT = m.map(x => ({ ...x, nn: N(x.nombre), tk: toks(x.nombre), refs: new Set(x.refs.map(([n, r]) => n + "|" + r)) })); });
  return cargaA;
}
const terms = q => { const o = []; toks(q).forEach(w => { o.push(w); if (SIN[w]) o.push(...SIN[w].split(" ")); }); return [...new Set(o)]; };
const pasa = n => n && (filtro.amb === "Todos" || n.ambito === filtro.amb) && (filtro.eta === "Todas" || n.etapas.includes(filtro.eta));

// Claves del índice para una raíz: por prefijo y, si no hay ninguna, las parecidas (erratas: «promocon», «suspenas»).
const CLAVES_CACHE = new Map();
function claves(t) {
  if (CLAVES_CACHE.has(t)) return CLAVES_CACHE.get(t);
  let ks = t.length >= 5 ? KEYS.filter(k => k.startsWith(t)) : IDX.has(t) ? [t] : [];
  if (!ks.length && t.length >= 4) {
    const max = t.length >= 7 ? 2 : 1;
    const cand = KEYS.filter(k => Math.abs(k.length - t.length) <= max && k[0] === t[0]).map(k => [k, dist(k, t, max)]).filter(([, d]) => d <= max);
    const dmin = Math.min(...cand.map(([, d]) => d));
    ks = cand.filter(([, d]) => d === dmin).map(([k]) => k);
  }
  CLAVES_CACHE.set(t, ks);
  return ks;
}
function dist(a, b, max) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let min = i;
    for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (cur[j] < min) min = cur[j]; }
    if (min > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
// Cada palabra de la pregunta forma un grupo con sus sinónimos: un artículo «cubre» la palabra si contiene
// cualquiera de ellos. Así «suspensa» cuenta igual si el artículo dice «evaluación negativa» o «no superada».
const grupos = q => toks(q).map(w => [...new Set([w, ...(SIN[w] ? SIN[w].split(" ") : [])].map(raiz))]);
function cercania(a, gs) {
  if (gs.length < 2) return 0;
  const tk = toks(a.x).map(raiz), pos = [];
  tk.forEach((t, j) => gs.forEach((g, gi) => { if (g.some(r => t.startsWith(r))) pos.push([j, gi]); }));
  const need = new Set(pos.map(p => p[1])).size; if (need < 2) return 0;
  let best = Infinity, cnt = new Map(), l = 0;
  for (let r = 0; r < pos.length; r++) {
    cnt.set(pos[r][1], (cnt.get(pos[r][1]) || 0) + 1);
    while (cnt.size === need) { best = Math.min(best, pos[r][0] - pos[l][0]); const g = pos[l][1]; cnt.set(g, cnt.get(g) - 1); if (!cnt.get(g)) cnt.delete(g); l++; }
  }
  return need / gs.length * 1.2 / (1 + best / 12);
}
// Materias de ESO y Bachillerato que nombra la pregunta (data/materias.json): con el nombre completo
// («Tecnología e Ingeniería») pesan 1; con la primera palabra de su nombre («materias de Tecnología») pesan .7.
const MAT_GEN = new Set("educacion primera segunda generales ciencias proyecto proyectos actividad materia formacion iniciacion ampliacion cultura imagen".split(" "));
function materiasDe(q) {
  const nq = ` ${toks(q).join(" ")} `, pq = new Set(toks(q));
  return MAT.map(m => {
    const toda = m.tk.length && nq.includes(` ${m.tk.join(" ")} `);
    const parte = m.tk.length && !MAT_GEN.has(m.tk[0]) && pq.has(m.tk[0]);
    return toda || parte ? { m, w: toda ? 1 : .7 } : null;
  }).filter(Boolean);
}
const supletoria = n => /supletori/.test(N(n.corto));
// Normas que la pregunta nombra por su número («Decreto 167/2003») o por su nombre («proyecto de ley de ratios», «LOPIVI»).
const NOMBRE_GEN = new Set("orden decreto real ley proyecto organica educacion andalucia centros docentes alumnado profesorado".split(" "));
function normasNombradas(q) {
  const nq = N(q), pq = new Set(toks(q).filter(t => !NOMBRE_GEN.has(t))), nums = nq.match(/\d+\/\d{4}/g) || [];
  return D.filter(n => {
    const c = N(`${n.corto} ${n.titulo}`);
    if (nums.some(x => c.includes(x))) return true;
    const sig = new Set(toks(n.corto).filter(t => !NOMBRE_GEN.has(t) && !/^\d/.test(t)));
    if (sig.size === 1 && [...sig][0].length <= 7 && pq.has([...sig][0]) && /^[A-ZÁÉÍÓÚ]{3,}$/.test(n.corto.split(/[ (]/)[0])) return true;
    return [...sig].filter(t => pq.has(t)).length >= 2;
  });
}
// Etapas que nombra la pregunta («ESO y Bachillerato» nombra las dos).
const etapasDe = ts => [ts.some(t => t === "eso" || t === "secundaria") && "ESO", ts.some(t => t.startsWith("bachiller")) && "Bachillerato", ts.some(t => t === "fp" || t === "ciclo" || t === "ciclos") && "FP"].filter(Boolean);
const ETAPA_W = new Set(["eso", "secundaria", "bachillerato", "bachiller", "fp"]);
// «4º de ESO», «1.º Bachillerato» → «cuarto», «primero»: las normas escriben los cursos con letra.
const ORD = ["", "primero", "segundo", "tercero", "cuarto"];
const ordinales = q => String(q).replace(/(^|[^\d])([1-4])\s*(?:\.?\s*[ºo°ª]|er|ro|do|to)?(?=\s|$|[,.;?)])/g, (m, a, d) => `${a}${ORD[d]}`);
function buscaArticulos(ts, q = ULTQ, max = 10) {
  q = ordinales(q); ts = [...new Set([...ts, ...terms(q)])];
  const gs = grupos(q).filter(g => g.some(t => claves(t).length));
  if (!gs.length) return [];
  const pal = toks(q);
  // Las palabras de etapa («ESO», «Bachillerato») orientan hacia las normas de esa etapa, pero casi ningún artículo
  // las repite en su texto: pesan poco en la cobertura para no desplazar a los artículos que tratan el tema.
  const esEtapa = toks(q).map(w => ETAPA_W.has(w));
  const soloEtapa = esEtapa.every(Boolean);
  const sc = new Map(), cubre = new Map(), Nn = A.length, peso = [];
  gs.forEach((g, gi) => {
    const mejor = new Map();
    // Peso del grupo: lo raras que son sus palabras. «alumno» aparece en casi todo y pesa poco.
    peso[gi] = Math.max(...g.flatMap(t => claves(t).map(k => Math.log(1 + Nn / (IDX.get(k).length + 1)))), .1) * (esEtapa[gi] && !soloEtapa ? .3 : 1);
    g.forEach((t, ti) => {
      const vis = new Set();
      claves(t).forEach(k => {
        const post = IDX.get(k); if (!post) return;
        const idf = Math.log(1 + (Nn - post.length + .5) / (post.length + .5)) * (ti ? .8 : 1) * (esEtapa[gi] && !soloEtapa ? .3 : 1);
        post.forEach(([i, c]) => { if (vis.has(i)) return; vis.add(i); const v = idf * c * 2.2 / (c + 1.2 * (.25 + .75 * LEN[i] / AVG)); mejor.set(i, (mejor.get(i) || 0) + v); });
      });
    });
    mejor.forEach((v, i) => { sc.set(i, (sc.get(i) || 0) + v); cubre.set(i, (cubre.get(i) || 0) + peso[gi]); });
  });
  const k = peso.reduce((a, b) => a + b, 0);
  // Etapas mencionadas en la pregunta: dan prioridad a las normas de esas etapas.
  const ets = etapasDe(ts);
  // Lo que dice la propia norma (título, resumen, temas y puntos clave) da contexto a sus artículos: en la Ley de
  // incompatibilidades un artículo sobre «actividades privadas» trata del profesorado aunque no lo nombre.
  // Cada palabra de la pregunta que aparece en la ficha de la norma cuenta como medio cubierta.
  const fichas = new Map();
  const ficha = id => { if (!fichas.has(id)) { const n = porId(id); fichas.set(id, n ? N(`${n.titulo} ${n.corto} ${n.resumen || ""} ${(n.temas || []).join(" ")} ${(n.puntos || []).map(p => p.texto).join(" ")}`) : ""); } return fichas.get(id); };
  if (!soloEtapa) {
    const enArt = new Map();
    gs.forEach((g, gi) => { if (esEtapa[gi]) return; const dentro = new Set(); g.forEach(t => claves(t).forEach(k => (IDX.get(k) || []).forEach(([i]) => dentro.add(i)))); enArt.set(gi, dentro); });
    sc.forEach((_, i) => { const f = ficha(A[i].n); enArt.forEach((dentro, gi) => { if (!dentro.has(i) && gs[gi].some(r => f.includes(r))) cubre.set(i, (cubre.get(i) || 0) + peso[gi] * .5); }); });
  }
  // Un artículo de una norma propia de la etapa trata de esa etapa aunque no la nombre («Orden de ESO», artículo 5):
  // cuenta como si cubriera la palabra de etapa.
  if (!soloEtapa) gs.forEach((g, gi) => {
    if (!esEtapa[gi]) return;
    const e = etapasDe(g.concat(pal[gi]))[0]; if (!e) return;
    sc.forEach((_, i) => { const n = porId(A[i].n); if (n && n.etapas.length < 3 && n.etapas.includes(e) && !N(A[i].x).includes(pal[gi])) cubre.set(i, (cubre.get(i) || 0) + peso[gi]); });
  });
  const mats = materiasDe(q);
  const cand = [...sc].filter(([i]) => pasa(porId(A[i].n))).map(([i, s]) => {
    const a = A[i], n = porId(a.n), tt = N(a.t);
    const enTitulo = gs.filter(g => g.some(r => tt.includes(r))).length;
    const comunes = ets.filter(e => n.etapas.includes(e)).length;
    const fEt = ets.length ? (comunes ? (n.etapas.length <= ets.length ? 1.5 : 1.1) : .6) : 1;
    // Título del artículo: más peso cuanto más de él coincide con la pregunta («Título de Bachiller» frente a «Obtención del título de Bachiller desde otras enseñanzas»).
    const tTok = toks(a.t).length || 1;
    // Normas solo supletorias en Andalucía (RD 732/1995) y artículos que solo modifican otra norma («Modificación de la
    // Orden…»: su contenido ya figura, como redacción vigente, en el artículo modificado) bajan.
    // En las normas que el BOE consolida, esos artículos modificadores ya están incorporados al texto de la norma
    // modificada y su redacción puede estar superada (LO 3/2007 modificando la antigua Ley 30/1984): no se usan.
    if (/^modificaci/.test(tt) && n.texto?.consolidado) return null;
    const fSup = supletoria(n) ? .5 : 1, fMod = /^modificaci/.test(tt) ? .6 : 1;
    return { a, s: (s + 1.5 * enTitulo * (1 + enTitulo / tTok)) * (cubre.get(i) / k) ** 2 * (n.estado === "tramitacion" ? .6 : n.estado === "derogada" ? .3 : 1) * (a.d ? .3 : 1) * fEt * fSup * fMod };
  }).filter(Boolean);
  // Artículos que recogen las materias nombradas: suben aunque solo las citen una vez en una lista larga. Más aún
  // los que ordenan la etapa o el curso («Organización del cuarto curso»), que es donde se dice dónde se cursa cada una.
  if (mats.length) {
    const top = Math.max(...cand.map(h => h.s), 1), wt = Math.max(...mats.map(x => x.w));
    cand.forEach(h => {
      const km = h.a.n + "|" + h.a.r, dentro = mats.filter(x => x.m.refs.has(km)); if (!dentro.length) return;
      const wm = (Math.max(...dentro.map(x => x.w)) + .15 * (dentro.length - 1)) / wt;
      const canon = /organizaci|ordenaci|materias/.test(N(h.a.t)) && !/diversificaci|adult/.test(N(h.a.t)) ? 1 : .5;
      const fEt = ets.length ? (ets.some(e => porId(h.a.n).etapas.includes(e)) ? 1 : .5) : 1;
      h.s = h.s * (1 + wm) + top * .7 * wm * canon * fEt;
    });
  }
  cand.sort((x, y) => y.s - x.s).splice(80);
  // Palabra exacta: «Tecnología» debe preferir los artículos que dicen «Tecnología» a los que solo dicen «tecnologías» o «tecnológico».
  const exactas = pal.map((w, gi) => !esEtapa[gi] && w.length >= 5 && raiz(w) !== w ? new RegExp(`\\b${w}\\b`) : null);
  const pesoEx = exactas.reduce((acc, re, gi) => acc + (re ? peso[gi] || 0 : 0), 0);
  // Cercanía: premia los artículos donde las palabras de la pregunta aparecen juntas en una misma frase.
  const orden = cand.map(h => {
    const txt = pesoEx ? N(`${h.a.t} ${h.a.x}`) : "";
    const ex = pesoEx ? exactas.reduce((acc, re, gi) => acc + (re && re.test(txt) ? peso[gi] || 0 : 0), 0) / pesoEx : 0;
    return { ...h, s: h.s * (1 + cercania(h.a, gs)) * (1 + .6 * ex) };
  }).sort((x, y) => y.s - x.s);
  // Variedad: cada artículo más de la misma norma cuenta un poco menos, para que entren las normas estatal y andaluza
  // y las distintas etapas cuando la pregunta abarca varias.
  const vistas = new Map();
  const dv = ets.length > 1 || mats.length > 1 ? .85 : .95;
  const res = orden.slice(0, Math.max(40, max)).map(h => { const c = vistas.get(h.a.n) || 0; vistas.set(h.a.n, c + 1); return { ...h, s: h.s * dv ** c }; })
    .sort((x, y) => y.s - x.s);
  // Preguntas sobre qué materias hay o dónde se cursan: van primero los artículos que ordenan cada curso en que
  // aparece cada materia nombrada (Orden andaluza, luego decreto andaluz, luego real decreto), aunque la citen de pasada.
  if (mats.length && /\b(materias?|asignaturas?|optativas?|cursa|cursan|cursar|modalidad|troncal(es)?)\b/.test(N(q))) {
    const nivel = n => ({ "o-eso": 0, "o-bach": 0, d102: 1, d103: 1, rd217: 2, rd243: 2 })[n] ?? 9;
    const picks = [], ya = new Set();
    for (const lv of [0, 1, 2]) for (const x of [...mats].sort((p, r) => r.w - p.w)) {
      for (const h of A.filter(a => nivel(a.n) === lv && x.m.refs.has(a.n + "|" + a.r))) {
        const n = porId(h.n), tt = N(h.t);
        if (!pasa(n) || h.d || !/organizaci|ordenaci|materias/.test(tt) || /diversificaci|adult|asignaci/.test(tt)) continue;
        if (ets.length && !ets.some(e => n.etapas.includes(e))) continue;
        const kk = h.n + "|" + h.r; if (ya.has(kk) || picks.length >= Math.min(8, max - 2)) continue;
        ya.add(kk); picks.push(res.find(r => r.a === h) || { a: h, s: 0 });
      }
    }
    return [...picks, ...res.filter(r => !ya.has(r.a.n + "|" + r.a.r))].slice(0, max);
  }
  return res.slice(0, max);
}
// Puntos clave: cada palabra pesa según lo rara que es en el corpus («acoso» pesa mucho más que «procedimiento»),
// y solo se muestran los que cubren al menos la mitad del peso de la pregunta.
function buscaPuntos(ts, q = ULTQ) {
  const gs = grupos(q).filter(g => g.some(t => claves(t).length)); if (!gs.length) return [];
  const Nn = A.length || 1;
  const peso = gs.map(g => Math.max(...g.flatMap(t => claves(t).map(k => Math.log(1 + Nn / (IDX.get(k).length + 1)))), .1));
  const total = peso.reduce((x, y) => x + y, 0), out = [];
  D.filter(pasa).forEach(n => n.puntos.forEach((p, i) => {
    const b = N(p.texto + " " + p.art + " " + p.temas.join(" "));
    const sc = gs.reduce((acc, g, gi) => acc + (g.some(t => b.includes(t)) ? peso[gi] : 0), 0) / total;
    if (sc >= .5) out.push({ n, p, i, s: sc });
  }));
  return out.sort((x, y) => y.s - x.s).slice(0, 4);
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
const tags = n => `<span class="tag ${n.ambito === "Estatal" ? "est" : "and"}">${n.ambito === "Estatal" ? "BOE · Estatal" : "BOJA · Andalucía"}</span>` + (n.estado === "tramitacion" ? `<span class="tag tram">En tramitación, no vigente</span>` : n.estado === "derogada" ? `<span class="tag der">Derogada</span>` : "") + (n.texto ? "" : `<span class="tag pend">Sin texto literal aún</span>`);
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
  <h2>Títulos de Formación Profesional</h2>
  <div class="grid"><a class="tema" href="#/fp"><span class="ic">${ico("M4 7h16v12H4zM9 7V4h6v3M4 12h16")}</span><span><b>Títulos de FP en Andalucía</b><small>Módulos y horas de cada curso, normativa de currículo y resultados de aprendizaje y criterios de evaluación de cada módulo</small></span></a></div>
  <h2>Guías paso a paso</h2>
  <div class="grid">${GUIAS.map(g => `<a class="tema" href="#/guia/${g.id}"><span class="ic">${ico("M5 4h14v16H5zM9 9h6M9 13h6M9 17h3")}</span><span><b>${E(g.t)}</b><small>${E(g.para)}</small></span></a>`).join("")}</div>`;
}

function filtrosHtml() {
  const seg = (k, opts, lab) => `<div class="chips" data-filtro="${k}"><span>${lab}</span>${opts.map(o => `<button class="chip" data-v="${o}" aria-pressed="${filtro[k] === o}">${o}</button>`).join("")}</div>`;
  return `<div class="filters">${seg("amb", ["Todos", "Estatal", "Andalucía"], "Ámbito")}${seg("eta", ["Todas", "ESO", "Bachillerato", "FP"], "Etapa")}</div>`;
}

let ULT = null, ULTQ = "", CITAS = {};
// Respuesta rápida sin IA: las frases literales de los mejores artículos que más términos de la pregunta contienen.
function respuestaRapida(ar, ts) {
  const rs = [...new Set(ts.map(raiz))];
  const frases = [];
  ar.slice(0, 4).forEach((h, k) => {
    const nuevo = pendientes(h.a).find(m => m.nuevo);
    const base = nuevo ? nuevo.nuevo : h.a.x;
    base.split(/\n|(?<=[.;])\s+(?=[A-ZÁÉÍÓÚÑ0-9])/).map(f => f.trim()).filter(f => f.length > 40).forEach((f, i) => {
      const nf = N(f); const c = rs.filter(r => nf.includes(r)).length;
      if (/p[áa]gina \d+|ANEXO|^\d+ - /.test(f)) return;
      if (c >= Math.min(2, rs.length) || c / rs.length >= .6) frases.push({ f: f.length > 420 ? f.slice(0, 420) + "…" : f, s: c / rs.length + (/\d/.test(f) ? .15 : 0) - k * .12 - i * .01, k, h });
    });
  });
  const out = [], porArt = {};
  for (const x of frases.sort((a, b) => b.s - a.s)) { if (out.length >= 3) break; if ((porArt[x.k] = (porArt[x.k] || 0) + 1) > 2) continue; out.push(x); }
  return out;
}
async function vBuscar(q) {
  $("#q").value = q;
  if (!A.length) { $("#main").innerHTML = `<p class="empty">Buscando en el texto de las normas…</p>`; await articulos(); }
  ULTQ = q;
  await Promise.race([cargaTitulos(), new Promise(r => setTimeout(r, 1500))]);
  const ts = terms(q), ar = ts.length ? buscaArticulos(ts, q) : [], pu = ts.length ? buscaPuntos(ts, q) : [];
  ULT = { q, ar, pu, ts };
  const normasRel = [...new Set([...ar.map(h => h.a.n), ...pu.map(h => h.n.id)])].slice(0, 6).map(porId);
  const rr = respuestaRapida(ar, ts);
  CITAS = {}; CONV = null;
  rr.forEach((x, i) => { CITAS["r-" + i] = { norma: porId(x.h.a.n).corto, ref: x.h.a.r + (x.h.a.t ? ". " + x.h.a.t : ""), url: `#/norma/${x.h.a.n}/${x.h.a.s}`, k: { tipo: "art", n: x.h.a.n, r: x.h.a.r } }; });
  const caja = window.ASISTENTE_URL && (ar.length || pu.length)
    ? `<div class="ia" id="ia" aria-live="polite"><h3>Respuesta del asistente</h3><p class="nota">Redactando una respuesta con los artículos encontrados…</p></div>`
    : rr.length ? `<div class="ia rapida"><h3>Lo que dice la norma</h3><ul>${rr.map(x => `<li><p>«${hl(x.f, ts)}»</p><a href="#/norma/${x.h.a.n}/${x.h.a.s}" data-cita="r-${rr.indexOf(x)}">${E(x.h.a.r)} · ${E(porId(x.h.a.n).corto)}</a>${marcaArt(x.h.a)}</li>`).join("")}</ul><p class="nota">Frases literales elegidas automáticamente. Lee el artículo completo antes de aplicarlo.</p></div>` : "";
  const vacio = `<div class="empty"><p>No encuentro artículos para «${E(q)}».</p><p>Prueba con palabras de la norma (por ejemplo «promoción», «titulación», «conductas contrarias», «reclamación») o con una de estas preguntas:</p><div class="chips">${EJEMPLOS.map(e => `<a class="chip" href="${buscarHref(e)}">${E(e)}</a>`).join("")}</div>${A.length ? "" : `<p class="warn">El texto de los artículos aún no está cargado en esta versión de la web. Vuelve a intentarlo en unos minutos.</p>`}</div>`;
  return `<p class="crumbs"><a href="#/">Inicio</a> › Búsqueda</p><h1>${E(q)}</h1>${filtrosHtml()}
  <div class="layout"><section>
    ${caja}
    ${ar.length ? `<h2 class="sub">Artículos aplicables</h2>` + ar.map(h => { const n = porId(h.a.n); return `<article class="hit"><div class="head"><span class="ref">${E(h.a.r)}${h.a.t ? ". " + E(h.a.t) : ""}</span><span class="norma"><a href="#/norma/${n.id}/${h.a.s}">${E(n.corto)}</a></span></div><div class="tags">${tags(n)}${marcaArt(h.a)}</div>${estadoArt(h.a, ts)}<p class="txt">${hl(extracto(h.a.x, ts), ts)}</p>${accionesArt(n, h.a)}</article>`; }).join("") : vacio}
  </section><aside class="side">
    ${pu.length ? `<h3>Puntos clave relacionados</h3>${pu.map(h => `<div class="pk"><b>${E(h.p.art)}</b> · <a href="#/norma/${h.n.id}">${E(h.n.corto)}</a><p>${hl(h.p.texto, ts)}</p></div>`).join("")}<p class="nota">Los puntos clave son resúmenes orientativos.</p>` : ""}
    ${(() => { const tf = buscaTitulos(toks(q)); return tf.length ? `<h3 style="margin-top:18px">Títulos de FP</h3><ul class="list">${tf.map(filaTitulo).join("")}</ul>` : ""; })()}
    ${normasRel.length ? `<h3 style="margin-top:18px">Normas relacionadas</h3><ul class="list">${normasRel.map(n => `<li><a href="#/norma/${n.id}"><strong>${E(n.corto)}</strong><small>${E(n.diario)}</small></a></li>`).join("")}</ul>` : ""}
    ${GUIAS.filter(g => g.claves.some(c => ts.map(raiz).some(t => raiz(c) === t))).slice(0, 2).map(g => `<a class="tema" style="margin-top:14px" href="#/guia/${g.id}"><span class="ic">${ico("M5 4h14v16H5zM9 9h6M9 13h6M9 17h3")}</span><span><b>Guía: ${E(g.t)}</b><small>${E(g.para)}</small></span></a>`).join("")}
  </aside></div>`;
}

function vNormas(tema) {
  // Buscador del catálogo: cada palabra (o número, como «500/2024») tiene que aparecer en la ficha de la norma.
  const ps = N(filtro.q).split(/[^a-z0-9/]+/).filter(Boolean);
  const L = D.filter(pasa).filter(n => !tema || n.temas.includes(tema))
    .filter(n => !ps.length || ps.every(p => (n._q ||= N(`${n.corto} ${n.titulo} ${n.resumen || ""} ${n.rango || ""} ${n.diario || ""} ${n.id}`)).includes(p)));
  const cmp = (ORDENES[filtro.orden] || ORDENES.catalogo)[1]; if (cmp) L.sort(cmp);
  const t = tema && TEMAS[tema];
  const puntos = tema ? L.flatMap(n => n.puntos.filter(p => p.temas.includes(tema)).map(p => ({ n, p }))) : [];
  return `<p class="crumbs"><a href="#/">Inicio</a> › ${t ? `<a href="#/normas">Normas</a> › ${t[0]}` : "Normas"}</p>
  <h1>${t ? t[0] : "Todas las normas"}</h1><p class="lead">${t ? t[1] + "." : "Catálogo de normativa estatal y andaluza incluida en la herramienta."}</p>${filtrosHtml()}
  <div class="filters"><input id="nq" class="field" type="search" placeholder="Buscar norma por nombre, número o tema (p. ej. 500/2024, evaluación, móviles)" value="${E(filtro.q)}" aria-label="Buscar en el catálogo de normas"><select id="norden" class="field" aria-label="Ordenar normas">${Object.entries(ORDENES).map(([k, [l]]) => `<option value="${k}"${filtro.orden === k ? " selected" : ""}>Orden: ${l}</option>`).join("")}</select><small class="nnum">${L.length} de ${D.filter(n => !tema || n.temas.includes(tema)).length} normas</small></div>
  ${puntos.length ? `<details class="puntosd" open><summary>Lo esencial sobre ${t[0].toLowerCase()} (${puntos.length} puntos clave)</summary><div class="puntos">${puntos.map(({ n, p }) => `<div><b>${E(p.art)} · <a href="#/norma/${n.id}">${E(n.corto)}</a></b><p>${E(p.texto)}</p></div>`).join("")}</div></details><h2>Normas</h2>` : ""}
  <ul class="list">${L.map(n => `<li><a href="#/norma/${n.id}"><strong>${E(n.corto)}</strong><small>${E(n.rango)} · ${E(n.diario)}${n.texto ? ` · ${n.texto.articulos} artículos` : ""}</small><span class="tags">${tags(n)}</span></a></li>`).join("") || `<li class="empty">Ninguna norma con estos filtros.</li>`}</ul>`;
}

async function vNorma(id, art) {
  const n = porId(id); if (!n) return `<h1>Norma no encontrada</h1><p><a href="#/normas">Volver al catálogo</a></p>`;
  if (n.texto && !A.length) { $("#main").innerHTML = `<p class="empty">Cargando el texto de la norma…</p>`; await articulos(); }
  const arts = A.filter(a => a.n === id);
  return `<p class="crumbs"><a href="#/">Inicio</a> › <a href="#/normas">Normas</a> › ${E(n.corto)}</p>
  <div class="tags">${tags(n)}</div><h1>${E(n.corto)}</h1><p class="lead">${E(n.titulo)}</p>
  ${n.estado === "tramitacion" ? `<p class="warn">Esta norma no está en vigor. Se incluye para seguir su tramitación.</p>` : n.estado === "derogada" ? `<p class="warn">Esta norma está derogada${n.derogada_por ? ` por ${E(n.derogada_por)}` : ""}. Se mantiene solo como referencia: no la apliques.</p>` : ""}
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


// ---------- Títulos de FP ----------
// Ficha de cada título que se oferta en Andalucía (módulos y horas, normativa) y currículo estatal de cada módulo
// (resultados de aprendizaje, criterios de evaluación y contenidos básicos del real decreto, desde el BOE).
let FP = null, cargaFP = null;
const RD = {}, COMUNES_FP = ["BOE-A-2023-16889", "BOE-A-2014-2360", "BOE-A-2024-10682", "BOE-A-2024-10683", "BOE-A-2024-10684", "BOE-A-2024-10685"];
const GRADOS = [["basico", "Grado básico"], ["medio", "Grado medio"], ["superior", "Grado superior"], ["ce-medio", "Especialización (medio)"], ["ce-superior", "Especialización (superior)"], ["programa", "Programas específicos"]];
const filtroFP = { grado: "Todos", fam: "Todas", q: "" };
function cargaTitulos() {
  if (!cargaFP) cargaFP = fetch("data/fp.json").then(r => r.ok ? r.json() : []).catch(() => []).then(t => { FP = t; });
  return cargaFP;
}
function cargaRD(id) {
  if (!RD[id]) RD[id] = fetch(`data/fp/rd/${id}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
  return RD[id];
}
const fpTxt = t => N(`${t.nombre} ${t.familia} ${t.modulos.map(m => m.nombre + " " + m.codigo).join(" ")} ${t.salidas.join(" ")}`);
function buscaTitulos(ts, max = 6) {
  if (!FP || !ts.length) return [];
  const rs = [...new Set(ts.map(raiz))];
  return FP.map(t => { const x = fpTxt(t), nom = N(t.nombre); const c = rs.filter(r => x.includes(r)).length; return { t, s: c / rs.length + rs.filter(r => nom.includes(r)).length * .5 }; })
    .filter(h => h.s >= .67).sort((a, b) => b.s - a.s).slice(0, max).map(h => h.t);
}
function filaTitulo(t) {
  return `<li><a href="#/fp/${t.id}"><strong>${E(t.nombre)}</strong><small>${E(t.grado_texto)}${t.familia ? " · " + E(t.familia) : ""}${t.horas ? ` · ${t.horas} horas` : ""} · ${t.modulos.length} módulos${t.cambios ? ` · <span class="actz">actualizado con ${t.cambios} ${t.cambios === 1 ? "cambio posterior" : "cambios posteriores"}</span>` : ""}</small></a></li>`;
}
async function vFP() {
  if (!FP) { $("#main").innerHTML = `<p class="empty">Cargando los títulos de FP…</p>`; await cargaTitulos(); }
  if (!FP.length) return `<p class="crumbs"><a href="#/">Inicio</a> › Títulos de FP</p><h1>Títulos de FP</h1><p class="warn">Los títulos de FP aún no están cargados en esta versión de la web.</p>`;
  const fams = [...new Set(FP.flatMap(t => t.familias || [t.familia]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
  const ts = toks(filtroFP.q).map(raiz);
  const L = FP.filter(t => (filtroFP.grado === "Todos" || t.grado === filtroFP.grado) && (filtroFP.fam === "Todas" || (t.familias || [t.familia]).includes(filtroFP.fam)) && (!ts.length || ts.every(r => fpTxt(t).includes(r))));
  const porFam = {}; for (const t of L) for (const f of (t.familias?.length ? t.familias : [t.familia || "Otras"])) if (filtroFP.fam === "Todas" || f === filtroFP.fam) (porFam[f] ||= []).push(t);
  const orden = g => GRADOS.findIndex(x => x[0] === g);
  return `<p class="crumbs"><a href="#/">Inicio</a> › Títulos de FP</p><h1>Títulos de Formación Profesional</h1>
  <p class="lead">Los ${FP.length} títulos, cursos de especialización y programas específicos que se ofertan en Andalucía: módulos y horas de cada curso, normativa de currículo y, para cada módulo, los resultados de aprendizaje y criterios de evaluación del real decreto.</p>
  <div class="filters"><div class="chips" data-fpf="grado"><span>Grado</span>${[["Todos", "Todos"], ...GRADOS].map(([v, l]) => `<button class="chip" data-v="${v}" aria-pressed="${filtroFP.grado === v}">${l}</button>`).join("")}</div>
  <div class="chips"><span>Familia</span><select id="fpfam" class="field" aria-label="Familia profesional"><option>Todas</option>${fams.map(f => `<option${filtroFP.fam === f ? " selected" : ""}>${E(f)}</option>`).join("")}</select>
  <input id="fpq" class="field" type="search" placeholder="Buscar título, módulo o salida profesional" value="${E(filtroFP.q)}" aria-label="Buscar en los títulos de FP"></div></div>
  ${L.length ? Object.keys(porFam).sort((a, b) => a.localeCompare(b, "es")).map(f => `<h2>${E(f)} <small>(${porFam[f].length})</small></h2><ul class="list">${porFam[f].sort((a, b) => orden(a.grado) - orden(b.grado) || a.nombre.localeCompare(b.nombre, "es")).map(filaTitulo).join("")}</ul>`).join("") : `<p class="empty">Ningún título con estos filtros.</p>`}`;
}
// Texto de un módulo del real decreto: resultados de aprendizaje en negrita, criterios en lista.
function moduloHtml(txt) {
  const out = []; let lista = false;
  const cierra = () => { if (lista) { out.push("</ul>"); lista = false; } };
  for (const l of txt.split("\n")) {
    if (/^[a-zñ]\)\s/.test(l)) { if (!lista) { out.push('<ul class="crit">'); lista = true; } out.push(`<li>${E(l)}</li>`); continue; }
    cierra();
    if (/^\d{1,2}\.\s/.test(l) && l.length < 400) out.push(`<p class="ra"><b>${E(l)}</b></p>`);
    else if (/^(Criterios de evaluaci[óo]n|Resultados de aprendizaje|Contenidos b[áa]sicos|Orientaciones pedag[óo]gicas|Duraci[óo]n|Equivalencia en cr[ée]ditos)/i.test(l)) out.push(`<h4>${E(l)}</h4>`);
    else out.push(`<p>${E(l)}</p>`);
  }
  cierra();
  return out.join("");
}
// Redacción vigente de un real decreto de título (data/fp/vigente/<BOE>.json): artículos y módulos con los
// cambios de las normas posteriores ya aplicados, y la lista de esas normas.
const VIG = {};
function cargaVig(id) {
  if (!VIG[id]) VIG[id] = fetch(`data/fp/vigente/${id}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
  return VIG[id];
}
const boeUrl = id => `https://www.boe.es/buscar/doc.php?id=${id}`;
function diffOps(A, B) {
  const n = A.length, m = B.length;
  if (n * m > 3e6) return null;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { out.push(["=", A[i]]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) out.push(["-", A[i++]]);
    else out.push(["+", B[j++]]);
  }
  while (i < n) out.push(["-", A[i++]]);
  while (j < m) out.push(["+", B[j++]]);
  return out;
}
// Línea cambiada: se marcan solo las palabras que cambian.
function diffPalabras(a, b) {
  const ops = diffOps(a.split(/(\s+)/), b.split(/(\s+)/));
  if (!ops) return `<del>${E(a)}</del> <ins>${E(b)}</ins>`;
  return ops.map(([t, w]) => t === "=" ? E(w) : t === "+" ? `<ins>${E(w)}</ins>` : `<del>${E(w)}</del>`).join("");
}
// Diferencias entre la redacción original y la vigente: líneas añadidas, suprimidas y cambiadas.
function diffHtml(a, b) {
  // Se comparan las líneas sin su letra o número de lista: un criterio que solo cambia de letra no es un cambio.
  const sp = s => s.split("\n").map(l => l.replace(/\s+/g, " ").trim());
  const clave = l => l.replace(/^([a-zñ]|\d{1,2})[).]\s+/i, "");
  const A = sp(a), B = sp(b);
  const ops = diffOps(A.map(clave), B.map(clave));
  if (!ops) return `<p class="nota">El texto es demasiado largo para compararlo aquí.</p>`;
  // Recupera el texto completo (con su letra) de cada línea.
  let ia = 0, ib = 0;
  const full = ops.map(([t]) => t === "=" ? ["=", B[ib++], ia++] : t === "-" ? ["-", A[ia++]] : ["+", B[ib++]]);
  const VACIAS = new Set("se han ha de la el los las y en del un una a al que con por para sus su o e lo".split(" "));
  const pal = x => clave(x).toLowerCase().split(" ").filter(w => !VACIAS.has(w));
  const parecidas = (x, y) => { const px = new Set(pal(x)), py = pal(y); return py.length > 0 && py.filter(w => px.has(w)).length >= Math.max(2, Math.max(px.size, py.length) * 0.6); };
  const out = [];
  for (let k = 0; k < full.length;) {
    if (full[k][0] === "=") { out.push(`<p class="eq">${E(full[k][1])}</p>`); k++; continue; }
    const del = [], ins = [];
    while (k < full.length && full[k][0] === "-") del.push(full[k++][1]);
    while (k < full.length && full[k][0] === "+") ins.push(full[k++][1]);
    const n = Math.max(del.length, ins.length);
    for (let q = 0; q < n; q++) {
      const d = del[q], i = ins[q];
      if (d != null && i != null && parecidas(d, i)) out.push(`<p class="chg">${diffPalabras(d, i)}</p>`);
      else { if (d != null) out.push(`<p class="del">${E(d)}</p>`); if (i != null) out.push(`<p class="ins">${E(i)}</p>`); }
    }
  }
  return `<div class="diff">${out.join("")}</div>`;
}
const fechaCorta = f => f ? f.split("-").reverse().join("/") : "";
// Aviso de cambios de un artículo o módulo: quién le dio la redacción vigente y qué se corrigió.
function avisoCambios(x, tipoTexto) {
  if (!x?.cambios?.length) return "";
  const li = x.cambios.map(c => {
    const lk = `<a href="${boeUrl(c.id)}" target="_blank" rel="noopener">${E(c.norma)}</a>${c.fecha ? ` (BOE ${fechaCorta(c.fecha)})` : ""}`;
    if (c.tipo === "sustituye") return `<li><b>Nueva redacción</b> dada por ${lk}.</li>`;
    if (c.tipo === "añade") return `<li><b>Añadido</b> por ${lk}.</li>`;
    return `<li><b>Corregido</b> por ${lk}: donde decía «${E(c.dice)}» ahora dice «${E(c.debe)}».</li>`;
  }).join("");
  return `<div class="aviso mod"><p><b>Redacción vigente.</b> Este ${tipoTexto} ya incluye los cambios publicados después del real decreto original:</p><ul>${li}</ul>${x.nombre_anterior ? `<p>Antes se llamaba «${E(x.nombre_anterior)}».</p>` : ""}${x.original ? `<details><summary>Ver qué ha cambiado respecto al texto original</summary><p class="nota">En verde, lo que se añade o cambia; tachado en rojo, lo que se suprime.</p>${diffHtml(x.original, x.texto)}</details>` : ""}</div>`;
}
// Normas posteriores al real decreto, con lo que se ha incorporado y lo que hay que consultar aparte.
function historialFP(V) {
  if (!V?.historial?.length) return `<p class="nota">El análisis del BOE no recoge normas posteriores que modifiquen o corrijan este real decreto.</p>`;
  const etiqueta = { modifica: "Modificación", correccion: "Corrección de errores", desarrollo: "Desarrollo (currículo del Ministerio)", deroga: "Derogación parcial", anula: "Sentencia", otro: "Otra relación" };
  const orden = [...V.historial].sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
  return `<ul class="hist-fp">${orden.map(h => {
    const ap = h.aplicado;
    const partes = [];
    if (ap?.arts?.length) partes.push(`artículos ${[...new Set(ap.arts)].join(", ")}`);
    if (ap?.mods?.length) partes.push(`módulos ${[...new Set(ap.mods)].join(", ")}`);
    let estado = "";
    if (partes.length) estado = `<span class="ok">✓ Incorporado en esta página: ${E(partes.join("; "))}.</span>`;
    else if (h.tipo === "correccion" && ap?.correcciones) estado = `<span class="ok">✓ Corrección incorporada.</span>`;
    else if (h.tipo === "desarrollo") estado = `Currículo del Ministerio para su ámbito de gestión (Ceuta, Melilla, centros en el exterior). En Andalucía rige la orden de la Consejería.`;
    else if (h.tipo === "deroga") estado = `Deroga ${E(h.rel.replace(/,?\s*por .*$/, "").trim() || "parte del real decreto")}.`;
    else if (h.modo === "B") estado = `Cambio común a un grupo de títulos: se resume abajo lo que afecta a este.`;
    else if (h.tipo === "correccion" && h.de) estado = `Corrige la norma modificadora (${E(h.de)}).`;
    const pend = (h.pendientes || []).map(p => `<div class="par"><p class="nota">${E(p.contexto)}</p><p><b>Donde dice:</b> «${E(p.dice)}»</p><p><b>Debe decir:</b> «${E(p.debe)}»</p></div>`).join("");
    const det = [
      pend ? `<details><summary>Correcciones que afectan a tablas o partes que esta página no muestra (${h.pendientes.length})</summary>${pend}</details>` : "",
      h.texto ? `<details><summary>Texto de los cambios que afectan a este título</summary><div class="txtfp">${h.texto.split("\n").map(l => `<p>${E(l)}</p>`).join("")}</div></details>` : "",
      h.anexo ? `<details><summary>Anexo propio de este título en esa norma</summary><div class="txtfp">${h.anexo.split("\n").map(l => `<p>${E(l)}</p>`).join("")}</div></details>` : "",
      h.relacionadas?.length ? `<p class="nota">Cambios posteriores en esa norma: ${h.relacionadas.map(r => `${E(r.palabra.charAt(0) + r.palabra.slice(1).toLowerCase())} ${E(r.rel.replace(/^,\s*/, ""))} (<a href="${boeUrl(r.id)}" target="_blank" rel="noopener">ver en el BOE</a>)`).join("; ")}.</p>` : "",
    ].join("");
    return `<li class="hfp"><div><span class="tag${h.tipo === "modifica" || h.tipo === "correccion" ? " mod" : ""}">${etiqueta[h.tipo] || "Relación"}</span> <small>${h.fecha ? fechaES(h.fecha) : ""}</small></div>
      <p><a href="${boeUrl(h.id)}" target="_blank" rel="noopener"><strong>${E(h.norma)}</strong></a>${h.rel ? ` — ${E(h.palabra.toLowerCase())} ${E(h.rel.replace(/^,\s*/, ""))}` : ""}</p>${estado ? `<p class="nota">${estado}</p>` : ""}${det}</li>`;
  }).join("")}</ul>`;
}
async function vTituloFP(id, mod) {
  if (!FP) { $("#main").innerHTML = `<p class="empty">Cargando el título…</p>`; await cargaTitulos(); }
  const t = FP.find(x => x.id === id);
  if (!t) return `<h1>Título no encontrado</h1><p><a href="#/fp">Volver a los títulos de FP</a></p>`;
  const base = t.base || t.rd_boe;
  // Redacción vigente del RD del título y de los RD con módulos comunes; si aún no está generada, texto original.
  const [V, ...VC] = await Promise.all([base, ...COMUNES_FP].map(i => i ? cargaVig(i) : null));
  const antiguos = V ? [] : (await Promise.all([...(t.rd_extra || []), t.rd_boe].filter(Boolean).map(cargaRD))).filter(Boolean);
  const comunesOrig = VC.every(Boolean) ? [] : (await Promise.all(COMUNES_FP.map(cargaRD))).filter(Boolean);
  const fuentes = [V, ...antiguos, ...VC, ...comunesOrig].filter(Boolean);
  const ficha = c => { const de = fuentes.find(r => r.modulos?.[c]); return de ? { m: de.modulos[c], de } : null; };
  const cursos = [...new Set(t.modulos.map(m => m.curso))];
  const total = c => t.modulos.filter(m => m.curso === c).reduce((s, m) => s + (m.horas || 0), 0);
  const rdLink = base ? boeUrl(base) : null;
  const tipoN = { rd: "Real decreto (título y currículo básico estatal)", orden: "Orden de la Consejería (currículo en Andalucía)", correccion: "Corrección de errores", decreto: "Decreto andaluz", otro: "Otros documentos" };
  const art = re => V?.articulos?.find(a => re.test(a.titulo));
  const comp = art(/^Competencia general/i), ent = art(/^Entorno profesional/i);
  const nCambios = V ? V.historial.filter(h => h.tipo === "modifica" || h.tipo === "correccion").length : 0;
  const modHtml = m => {
    const f = ficha(m.codigo);
    if (!f) return `<p class="nota">${sinFichaFP(m.codigo) || (base && !V && !t.rd_texto ? "El currículo de este real decreto aún no está descargado en esta versión de la web." : "No se ha encontrado la ficha de este módulo en los reales decretos descargados (los de 2007 y algunos de 2008-2010 solo publican sus anexos en PDF).")}${rdLink ? ` Consúltalo en el <a href="${rdLink}" target="_blank" rel="noopener">real decreto del título</a>.` : ""}</p>`;
    const vig = !!f.de.historial;
    return `${avisoCambios(f.m, "módulo")}${moduloHtml(f.m.texto)}<p class="nota">Fuente: <a href="${E(f.de.url)}" target="_blank" rel="noopener">${E(f.de.titulo.split(",")[0])}</a> (${vig ? (f.m.cambios ? "redacción vigente: texto del BOE con los cambios indicados arriba ya aplicados" : "texto del BOE; ninguna norma posterior ha cambiado este módulo") : "texto original publicado en el BOE"}).</p>`;
  };
  const yaListados = new Set(t.normativa.map(n => (n.texto.match(/Real Decreto\s+(\d+\/\d{4})/i) || [])[1]).filter(Boolean));
  return `<p class="crumbs"><a href="#/">Inicio</a> › <a href="#/fp">Títulos de FP</a> › ${E(t.nombre)}</p>
  <div class="tags"><span class="tag">${E(t.grado_texto)}</span>${(t.familias || [t.familia]).filter(Boolean).map(f => `<span class="tag">${E(f)}</span>`).join("")}${nCambios ? `<span class="tag mod">Actualizado con ${nCambios} ${nCambios === 1 ? "cambio" : "cambios"} posteriores</span>` : ""}</div><h1>${E(t.nombre)}</h1>
  <div class="meta"><div><b>Duración</b>${t.horas ? t.horas + " horas" : "—"}</div><div><b>Módulos</b>${t.modulos.length}</div><div><b>Real decreto</b>${rdLink ? `<a href="${rdLink}" target="_blank" rel="noopener">${E(V?.num ? `RD ${V.num}` : "Abrir en el BOE")}</a>` : "—"}</div><div><b>Ficha oficial</b><a href="${E(t.ficha_junta)}" target="_blank" rel="noopener">Junta de Andalucía</a>${t.todofp ? ` · <a href="${E(t.todofp)}" target="_blank" rel="noopener">TodoFP</a>` : ""}</div></div>
  ${V && nCambios ? `<p class="aviso ok"><b>Información actualizada.</b> El currículo y el articulado de esta página son la redacción vigente: el texto original del real decreto con las ${nCambios} modificaciones y correcciones de errores publicadas después ya aplicadas. Cada módulo o artículo cambiado lo indica y permite comparar con el texto original. <a href="#cambios-fp">Ver los cambios</a>.</p>` : ""}
  ${t.base_corregida ? `<p class="aviso inf">El enlace oficial de este título apuntaba a otro real decreto (${E(t.base_corregida)}); se usa el que establece el título.</p>` : ""}
  ${comp ? `<h2>Competencia general</h2>${avisoCambios(comp, "artículo")}<p>${E(comp.texto)}</p>` : t.competencia ? `<p>${E(t.competencia)}</p>` : ""}
  ${ent?.cambios ? `<details class="puntosd"><summary>Entorno profesional y salidas (redacción vigente)</summary>${avisoCambios(ent, "artículo")}${ent.texto.split("\n").map(l => `<p>${E(l)}</p>`).join("")}</details>` : t.salidas.length ? `<details class="puntosd"><summary>Salidas profesionales (${t.salidas.length})</summary><ul>${t.salidas.map(s => `<li>${E(s)}</li>`).join("")}</ul>${ent ? `${avisoCambios(ent, "artículo")}${ent.texto.split("\n").map(l => `<p>${E(l)}</p>`).join("")}` : t.entorno ? `<p>${E(t.entorno)}</p>` : ""}</details>` : ""}
  <h2>Módulos profesionales y horas en Andalucía</h2>
  <p class="nota">Pulsa un módulo para ver sus resultados de aprendizaje, criterios de evaluación y contenidos básicos según el real decreto estatal, en su redacción vigente. La orden andaluza mantiene esos resultados y criterios y desarrolla los contenidos y orientaciones: consúltala en la normativa de abajo.</p>
  ${cursos.map(c => `<h3>${E(c)} <small>(${total(c)} horas)</small></h3><div class="mods">${t.modulos.filter(m => m.curso === c).map(m => { const f = ficha(m.codigo); return `<details class="mod" id="m-${E(m.codigo)}"${mod === m.codigo ? " open" : ""}><summary><span class="cod">${E(m.codigo)}</span> <span>${E(m.nombre)}${f?.m?.cambios ? ` <span class="tag mod">Actualizado</span>` : ""}</span> <span class="h">${m.horas ?? "—"} h</span></summary>${modHtml(m)}</details>`; }).join("")}</div>`).join("")}
  ${V?.articulos?.length ? `<h2>Real decreto del título: articulado vigente</h2><p class="nota">Texto de ${E(V.titulo.split(",")[0])} con las modificaciones posteriores aplicadas. ${V.articulos.filter(a => a.cambios).length ? `${V.articulos.filter(a => a.cambios).length} artículos tienen una redacción distinta de la original.` : "Ningún artículo ha cambiado de redacción completa; los cambios por apartados se explican en la lista de abajo."}</p>
  <div class="mods">${V.articulos.map(a => `<details class="mod"><summary><span class="cod">${E(a.ref.replace(/^Artículo\s+/, "Art. "))}</span> <span>${E(a.titulo)}${a.cambios ? ` <span class="tag mod">${a.cambios.some(c => c.tipo !== "corrige") ? "Nueva redacción" : "Corregido"}</span>` : ""}</span> <span></span></summary>${avisoCambios(a, "artículo")}<div class="txtfp">${a.texto.split("\n").map(l => `<p>${E(l)}</p>`).join("")}</div></details>`).join("")}</div>` : ""}
  ${V ? `<h2 id="cambios-fp">Cambios en la normativa estatal del título</h2><p class="nota">Según el análisis del BOE de ${E(V.titulo.split(",")[0])}: modificaciones, correcciones de errores (también las de las normas modificadoras) y desarrollo. Lo que cambia artículos o módulos completos ya está aplicado arriba; los cambios por apartados o de tablas se muestran aquí.</p>${historialFP(V)}` : ""}
  <h2>Normativa del título</h2>
  <ul class="list">${base && V?.num && !yaListados.has(V.num) ? `<li><a href="${rdLink}" target="_blank" rel="noopener"><strong>${E(nombreCortoFP(V.titulo))}</strong><small>Real decreto que establece el título (BOE)</small></a></li>` : ""}${t.normativa.map(n => `<li><a href="${E(n.enlace)}" target="_blank" rel="noopener"><strong>${E(n.texto)}</strong><small>${E(tipoN[n.tipo] || "")}</small></a></li>`).join("")}${V ? V.historial.filter(h => (h.tipo === "modifica" || h.tipo === "correccion") && !yaListados.has((h.norma.match(/Real Decreto\s+(\d+\/\d{4})/i) || [])[1])).map(h => `<li><a href="${boeUrl(h.id)}" target="_blank" rel="noopener"><strong>${E(h.norma)}</strong><small>${h.tipo === "correccion" ? "Corrección de errores" : "Modifica el real decreto del título"} · BOE ${fechaCorta(h.fecha)}</small></a></li>`).join("") : t.todofp_boe.filter(b => /Modificaci|Actualizaci|Correci/.test(b.texto)).map(b => `<li><a href="${E(b.enlace)}" target="_blank" rel="noopener"><strong>${E(b.texto)}</strong><small>BOE · según TodoFP</small></a></li>`).join("")}</ul>
  <h2>Normativa general de FP que también se aplica</h2>
  <ul class="list">${normasFP(t).map(([id, por]) => { const n = porId(id); return n ? `<li><a href="#/norma/${n.id}"><strong>${E(n.corto)}</strong><small>${E(por)}</small><span class="tags">${tags(n)}</span></a></li>` : ""; }).join("")}</ul>
  <p class="nota">${t.rd_2024?.length ? "Este título figura en la lista de títulos que el real decreto de 2024 adapta a la Ley Orgánica 3/2022 de FP (formación en empresa, módulos comunes nuevos, proyecto intermodular y horas). " : ""}La distribución horaria de esta página es la que publica la Junta para Andalucía.</p>`;
}
const nombreCortoFP = t => (t.match(/^(.*?\d{4},? de \d+ de [a-záéíóú]+)/i) || [, t])[1];

// Normas del catálogo que se aplican a un título además de su real decreto y su orden: el RD de 2024 que lo
// adapta a la Ley 3/2022 (si el título está en su lista), la ordenación estatal y andaluza de la FP.
function normasFP(t) {
  const L = (t.rd_2024 || []).map(id => [id, "Modifica este título para adaptarlo a la Ley 3/2022"]);
  L.push(["lo3-2022", "Ley de FP"], ["rd659", "Ordenación del Sistema de FP"], ["rd278-2023", "Calendario de implantación"]);
  if (t.grado === "basico") L.push(["rd127-2014", "Títulos de grado básico y sus módulos comunes"]);
  L.push(["rd1085-2020", "Convalidaciones"], ["d147", "Ordenación de la FP en Andalucía"], ["o-fp-eval", "Evaluación en Andalucía"],
    ["o-fp-empresa", "Formación en empresa en Andalucía"], ["o-fp-admision", "Admisión en Andalucía"], ["o-fp-modular", "Oferta modular en Andalucía"]);
  return L;
}

// Módulos sin ficha en un real decreto estatal: los propios de la oferta andaluza (códigos 999x) y los
// módulos comunes de grado básico con código andaluz (3159, 3161-3164), cuyo currículo fija la Junta.
function sinFichaFP(c) {
  if (/^999\d$/.test(c)) return "Módulo propio de la oferta andaluza (tutoría, optativa o unidad formativa): no tiene currículo en el BOE; lo concretan la orden andaluza y el centro.";
  if (/^(3159|316[1-4])$/.test(c)) return "Módulo común de los ciclos de grado básico con código andaluz: su currículo lo fija la orden andaluza del título (ver «Normativa» más abajo).";
  return "";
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
  else if (p[0] === "fp" && p[1]) { html = await vTituloFP(p[1], p[2]); nav = "fp"; }
  else if (p[0] === "fp") { html = await vFP(); nav = "fp"; }
  else html = vInicio();
  $("#main").innerHTML = html;
  if (p[0] === "buscar" && $("#ia") && window.ASISTENTE_URL) pregunta();
  document.querySelectorAll("[data-nav]").forEach(a => { if (a.dataset.nav === nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (p[0] !== "buscar") $("#q").value = "";
  const tit = { normas: "Normas", guias: "Guías", favoritos: "Guardados", fp: "Títulos de FP" }[nav];
  document.title = (p[0] === "buscar" ? params.get("q") + " · " : p[0] === "norma" && porId(p[1]) ? porId(p[1]).corto + " · " : p[0] === "fp" && p[1] && FP?.find(t => t.id === p[1]) ? FP.find(t => t.id === p[1]).nombre + " · " : tit ? tit + " · " : "") + "Normativa docente";
  if (art) { const el = document.getElementById("a-" + art); if (el) { el.classList.add("target"); el.scrollIntoView({ block: "start" }); document.querySelector(`.toc a[data-s="${art}"]`)?.classList.add("on"); } }
  else if (p[0] === "fp" && p[2] && document.getElementById("m-" + p[2])) document.getElementById("m-" + p[2]).scrollIntoView({ block: "start" });
  else window.scrollTo(0, 0);
  pintaFavs();
}
function pintaFavs() { const c = $("#nfav"); c.hidden = !favs.length; c.textContent = favs.length; }

// ---------- Eventos ----------
document.addEventListener("submit", e => {
  if (e.target.id !== "seguir") return;
  e.preventDefault(); const v = $("#q2").value; if (v.trim()) seguimiento(v);
});
$("#f").addEventListener("submit", e => { e.preventDefault(); const q = $("#q").value.trim(); if (q) location.hash = buscarHref(q); });
document.addEventListener("click", e => {
  const c = e.target.closest("[data-cita]");
  if (c && CITAS[c.dataset.cita] && !e.ctrlKey && !e.metaKey) { e.preventDefault(); abrePanel(CITAS[c.dataset.cita], +c.dataset.cita.split("-")[1] + 1, c); return; }
  const re = e.target.closest("[data-reintentar]"); if (re && CONV) { pideTurno(+re.dataset.reintentar); return; }
  if (e.target.closest("[data-cerrar]") || e.target.id === "velo") { cierraPanel(); return; }
  const g = e.target.closest("[data-fpf] button");
  if (g) { filtroFP.grado = g.dataset.v; ruta(); return; }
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
  const t = e.target.closest(".toc a");
  if (t && location.hash.endsWith("/" + t.dataset.s)) { e.preventDefault(); ruta(); }
});
document.addEventListener("input", e => {
  if (e.target.id === "filt") {
    const ts = toks(e.target.value).map(raiz);
    document.querySelectorAll("#arts .art").forEach(s => { const ok = !ts.length || ts.every(t => N(s.textContent).includes(t)); s.hidden = !ok; const l = document.querySelector(`.toc a[data-s="${s.dataset.s}"]`); if (l) l.parentElement.hidden = !ok; });
  }
  if (e.target.id === "fpq") { filtroFP.q = e.target.value; clearTimeout(vFP.t); vFP.t = setTimeout(async () => { const pos = e.target.selectionStart; $("#main").innerHTML = await vFP(); const q = $("#fpq"); q.focus(); q.setSelectionRange(pos, pos); }, 250); }
  if (e.target.id === "fpfam") { filtroFP.fam = e.target.value; ruta(); }
  if (e.target.id === "norden") { filtro.orden = e.target.value; store.set("nd-orden", filtro.orden); ruta(); }
  if (e.target.id === "nq") { filtro.q = e.target.value; clearTimeout(vNormas.t); vNormas.t = setTimeout(async () => { const pos = e.target.selectionStart; await ruta(); const q = $("#nq"); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }, 200); }
  if (e.target.dataset.nota !== undefined) { favs[+e.target.dataset.nota].nota = e.target.value; store.set("nd-favs", favs); }
});
window.addEventListener("hashchange", () => { cierraPanel(true); ruta(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") cierraPanel(); });

// Panel lateral con el artículo citado: se lee sin perder la respuesta y se cierra con la X, con Esc o tocando fuera.
let PANEL_ORIGEN = null;
function abrePanel(f, num, origen) {
  PANEL_ORIGEN = origen;
  const n = porId(f.k.n);
  let cuerpo = "";
  if (f.k.tipo === "art") {
    const a = A.find(x => x.n === f.k.n && x.r === f.k.r);
    cuerpo = a ? `<div class="tags">${tags(n)}${marcaArt(a)}</div>${estadoArt(a, ULT?.ts || [])}<p class="txt">${hl(a.x, ULT?.ts || [])}</p>${accionesArt(n, a)}<p><a class="btn" href="#/norma/${n.id}/${a.s}">Abrir en la norma completa</a></p>` : `<p>${E(f.texto)}</p>`;
  } else {
    const p = n.puntos[f.k.i];
    cuerpo = `<p class="txt">${E(p.texto)}</p><p class="nota">Punto clave: resumen orientativo de la norma.</p><p><a class="btn" href="#/norma/${n.id}">Abrir la norma</a></p>`;
  }
  const el = $("#panel");
  el.innerHTML = `<div class="phead"><span class="pnum">[${num}]</span><div><b>${E(f.ref)}</b><small>${E(n.corto)}</small></div><button class="btn" type="button" data-cerrar aria-label="Cerrar y volver a la respuesta">✕ Volver a la respuesta</button></div><div class="pbody">${cuerpo}</div>`;
  el.hidden = false; $("#velo").hidden = false; document.body.classList.add("con-panel");
  el.querySelector("[data-cerrar]").focus();
}
function cierraPanel(sinFoco) {
  const el = $("#panel"); if (!el || el.hidden) return;
  el.hidden = true; $("#velo").hidden = true; document.body.classList.remove("con-panel");
  if (!sinFoco && PANEL_ORIGEN && document.contains(PANEL_ORIGEN)) PANEL_ORIGEN.focus();
}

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
// El asistente recibe como mucho unos 2.400 caracteres por artículo. En los artículos largos (listas de materias,
// protocolos) lo que importa puede estar al final: se envían el comienzo y los apartados que contienen las palabras
// de la pregunta o las materias que nombra, marcando con «[…]» lo omitido.
const MAX_IA = 2300;
function recorte(x, q, max = MAX_IA) {
  if (!x || x.length <= max) return x;
  const rs = [...new Set(grupos(ordinales(q)).flat())], nombres = materiasDe(ordinales(q)).map(m => m.m.nn);
  const ls = x.split(/\n+/);
  const pu = ls.map((l, i) => { const n = N(l); return (i === 0 ? 100 : 0) + rs.filter(r => n.includes(r)).length + 3 * nombres.filter(m => n.includes(m)).length; });
  const elegidas = new Set([0]); let total = ls[0].length;
  for (const i of ls.map((_, i) => i).filter(i => i && pu[i] > 0).sort((a, b) => pu[b] - pu[a] || a - b)) {
    if (total + ls[i].length + 4 > max) continue;
    elegidas.add(i); total += ls[i].length + 1;
    // El apartado que introduce una lista («…podrá elegir entre las siguientes:») da sentido a la línea elegida.
    for (let j = i - 1; j > 0 && !elegidas.has(j); j--) if (/:\s*$/.test(ls[j])) { if (total + ls[j].length + 4 <= max) { elegidas.add(j); total += ls[j].length + 1; } break; } else if (!/^\s*([a-zñ]|\d+\.?º?)\)/.test(ls[j])) break;
  }
  if (elegidas.size === 1) return x.slice(0, max) + " […]";
  let out = "", prev = -1;
  for (const i of [...elegidas].sort((a, b) => a - b)) { out += (prev >= 0 && i !== prev + 1 ? "\n[…]\n" : prev >= 0 ? "\n" : "") + ls[i]; prev = i; }
  return out + (prev < ls.length - 1 ? "\n[…]" : "");
}
function textoParaIA(a, q = ULTQ) {
  const nuevos = pendientes(a).filter(m => m.nuevo);
  // Reforma ya publicada que entra en vigor más adelante: se añade la redacción futura (sin las notas del BOE).
  const fut = futuros(a).filter(m => m.nuevo).map(m => `\nREDACCIÓN QUE REGIRÁ DESDE ${m.desde} (${m.por}): ${recorte(m.nuevo.split(/\nTéngase en cuenta|\nRedacción anterior/)[0], q, 700)}`).join("");
  if (!nuevos.length) return recorte(a.x, q, MAX_IA - fut.length) + fut;
  const vig = nuevos.map(m => `REDACCIÓN VIGENTE (${m.por}): ${m.nuevo}`).join("\n");
  return recorte(vig, q, 1500) + `\nTEXTO ORIGINAL (sustituido en lo modificado): ${recorte(a.x, q, Math.max(500, MAX_IA - Math.min(vig.length, 1500)))}`;
}
// Conversación con el asistente: la primera pregunta usa los artículos de la búsqueda; las de seguimiento
// buscan de nuevo (pregunta nueva + contexto de la anterior), conservan los artículos citados y envían el historial.
let CONV = null;
// Norma derogada entera (no solo un artículo): el asistente debe saberlo y decir qué norma la sustituye.
const derogadaIA = n => n.estado === "derogada" ? `NORMA DEROGADA${n.derogada_por ? ` por ${n.derogada_por}` : ""}: no está en vigor; menciónalo y remite a la norma que la deroga.` : supletoria(n) ? `NORMA SOLO SUPLETORIA EN ANDALUCÍA: ${n.resumen} Úsala solo si ningún otro fragmento regula lo preguntado.` : "";
// Ficha de una norma que la pregunta nombra: su resumen y su estado (en tramitación, derogada…).
const fragFicha = n => ({ norma: n.corto, ref: "Ficha de la norma (resumen)", texto: `${n.titulo}. ${n.resumen || ""}${n.puntos?.length ? " Puntos clave: " + n.puntos.map(p => `${p.art}: ${p.texto}`).join(" ") : ""}`.slice(0, MAX_IA), estado: derogadaIA(n), url: `#/norma/${n.id}`, oficial: n.enlace, vigente: !["tramitacion", "derogada"].includes(n.estado), derogada: n.estado === "derogada", k: { tipo: "ficha", n: n.id } });
const fragArt = (h, q = ULTQ) => { const n = porId(h.a.n); return { norma: n.corto, ref: h.a.r + (h.a.t ? ". " + h.a.t : ""), texto: textoParaIA(h.a, q), estado: [derogadaIA(n), estadoParaIA(h.a)].filter(Boolean).join(" "), url: `#/norma/${n.id}/${h.a.s}`, oficial: h.a.u, vigente: !["tramitacion", "derogada"].includes(n.estado), derogada: n.estado === "derogada", k: { tipo: "art", n: n.id, r: h.a.r } }; };
const fragPunto = h => ({ norma: h.n.corto, ref: h.p.art + " (resumen)", texto: h.p.texto, estado: derogadaIA(h.n), url: `#/norma/${h.n.id}`, oficial: h.n.enlace, vigente: !["tramitacion", "derogada"].includes(h.n.estado), derogada: h.n.estado === "derogada", k: { tipo: "punto", n: h.n.id, i: h.i } });
const claveFrag = f => JSON.stringify(f.k);
function formatea(txt, ti, fr) {
  const linea = l => E(l).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[(\d+)\]/g, (m, k) => fr[+k - 1] ? `<a class="cita" href="${E(fr[+k - 1].url)}" data-cita="${ti}-${+k - 1}" title="${E(fr[+k - 1].norma + " · " + fr[+k - 1].ref)}">[${k}]</a>` : m);
  let html = "", lista = false;
  for (const l of txt.split(/\n+/).map(x => x.trim()).filter(Boolean)) {
    const v = l.match(/^[*\-•]\s+(.*)$/);
    if (v && !lista) { html += "<ul class=\"resp\">"; lista = true; }
    if (!v && lista) { html += "</ul>"; lista = false; }
    html += v ? `<li>${linea(v[1])}</li>` : `<p>${linea(l)}</p>`;
  }
  return html + (lista ? "</ul>" : "");
}
function pintaConv() {
  const box = $("#ia"); if (!box || !CONV) return;
  CITAS = {};
  const ult = CONV.turnos.length - 1;
  box.innerHTML = `<h3>Respuesta del asistente</h3>` + CONV.turnos.map((t, ti) => {
    t.fr.forEach((f, i) => { CITAS[`${ti}-${i}`] = f; });
    const usados = `<ol>${t.fr.map((f, i) => `<li><a href="${E(f.url)}" data-cita="${ti}-${i}">${E(f.norma)} · ${E(f.ref)}</a></li>`).join("")}</ol>`;
    return `<div class="turno">${ti ? `<p class="preg"><span>Tu pregunta</span>${E(t.q)}</p>` : ""}
      ${t.cargando ? `<p class="nota">Redactando una respuesta con los artículos encontrados…</p>` : t.error ? `<p class="warn">${E(t.error)} <button class="btn" type="button" data-reintentar="${ti}">Reintentar</button></p>` : formatea(t.resp, ti, t.fr) + (() => { const up = actualizaciones(t.fr, t.resp); return up.length ? `<div class="actualiz"><b>Actualizaciones</b><ul>${up.map(x => `<li>${E(x)}</li>`).join("")}</ul></div>` : ""; })()}
      ${t.cargando || t.error ? "" : ti === ult ? `<div class="usados"><h4>Artículos usados (${t.fr.length})</h4>${usados}</div>` : `<details class="usados"><summary>Artículos usados (${t.fr.length})</summary>${usados}</details>`}</div>`;
  }).join("") + (CONV.turnos[ult].cargando ? "" : `<form class="seguir" id="seguir"><label for="q2">¿Quieres aclarar algo o preguntar más sobre esto?</label><div><input id="q2" class="field" type="text" autocomplete="off" placeholder="Por ejemplo: ¿y si el alumno tiene adaptaciones?" maxlength="300"><button class="btn pri" type="submit">Preguntar</button></div></form>`) + `<p class="nota">Redactada por IA solo con los artículos citados. Puede contener errores: pulsa cada cita para comprobarla.</p>`;
  try { sessionStorage.setItem("nd-conv:" + N(CONV.q), JSON.stringify({ ...CONV, turnos: CONV.turnos.filter(t => t.resp) })); } catch {}
}
async function pideTurno(ti) {
  const t = CONV.turnos[ti], conv = CONV;
  t.cargando = true; t.error = null; pintaConv();
  // Historial: preguntas y respuestas anteriores, sin las citas numeradas (los números cambian en cada turno).
  const historial = conv.turnos.slice(0, ti).filter(x => x.resp).slice(-3).map(x => ({ pregunta: x.q, respuesta: x.resp.replace(/\s*\[\d+\]/g, "").slice(0, 900) }));
  try {
    const r = await fetch(window.ASISTENTE_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pregunta: t.q, historial, fragmentos: t.fr.map(({ oficial, k, url, ...f }) => f) }) });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.respuesta) throw new Error(j.error || "El asistente no está disponible ahora mismo.");
    t.resp = j.respuesta;
  } catch (e) { t.error = e.message; }
  t.cargando = false;
  if (CONV === conv) { pintaConv(); if (ti) document.querySelectorAll("#ia .turno")[ti]?.scrollIntoView({ block: "start", behavior: "smooth" }); }
}
// Lo que se envía al asistente con la primera pregunta: fichas de las normas que nombra (hasta 2), artículos y puntos clave.
function fragmentosDe(q, ar, pu) {
  const fichas = normasNombradas(q).filter(n => !n.texto || n.estado !== "vigente").slice(0, 2).map(fragFicha);
  return [...fichas, ...ar.map(h => fragArt(h, q)), ...pu.map(fragPunto)].slice(0, 10);
}
// Actualizaciones de los artículos citados, que la web añade siempre debajo de la respuesta: qué norma los modificó,
// qué reforma entra en vigor más adelante y qué normas están derogadas. Se omite lo que la respuesta ya nombra.
function actualizaciones(fr, resp) {
  const citados = [...new Set([...String(resp).matchAll(/\[(\d+)\]/g)].map(m => +m[1] - 1))].map(i => fr[i]).filter(Boolean);
  const nr = N(resp), ya = por => { const id = N(por).match(/\d+\/\d{4}|\d{1,2} de [a-z]+ de \d{4}/); return id && nr.includes(id[0]); };
  const hace3 = new Date(Date.now() - 3 * 365 * 864e5).toISOString().slice(0, 10), out = [];
  for (const f of citados) {
    const n = porId(f.k?.n); if (!n) continue;
    if (n.estado === "derogada" && n.derogada_por && !ya(n.derogada_por)) out.push(`${n.corto} está derogado por ${n.derogada_por}.`);
    if (n.estado === "tramitacion") out.push(`${n.corto} está en tramitación: no está en vigor.`);
    const a = f.k.tipo === "art" && A.find(x => x.n === f.k.n && x.r === f.k.r); if (!a) continue;
    const v = vigenteDe(a);
    if (v && v.desde && v.desde >= hace3 && !ya(v.por)) out.push(`${a.r} (${n.corto}): redacción vigente dada por ${v.por}${v.desde ? ` desde el ${fechaES(v.desde)}` : ""}.`);
    for (const m of pendientes(a)) if (!ya(m.por)) out.push(`${a.r} (${n.corto}): ${m.tipo === "deroga" ? "derogado" : "modificado"} por ${m.por}${m.desde ? ` desde el ${fechaES(m.desde)}` : ""}${m.nuevo ? "" : "; consulta la nueva redacción en esa norma"}.`);
    for (const m of futuros(a)) if (!ya(m.por)) out.push(`${a.r} (${n.corto}): cambiará el ${fechaES(m.desde)} por ${m.por}.`);
  }
  return [...new Set(out)];
}
function pregunta() {
  if (!$("#ia") || !ULT) return;
  let guardada = null; try { guardada = JSON.parse(sessionStorage.getItem("nd-conv:" + N(ULT.q))); } catch {}
  if (guardada?.turnos?.length) { CONV = guardada; return pintaConv(); }
  CONV = { q: ULT.q, turnos: [{ q: ULT.q, fr: fragmentosDe(ULT.q, ULT.ar, ULT.pu) }] };
  pideTurno(0);
}
function seguimiento(q2) {
  if (!CONV || !q2.trim()) return;
  const previa = CONV.turnos[CONV.turnos.length - 1];
  const ctx = `${q2} ${CONV.q}`;
  // La etapa de la pregunta inicial (ESO, Bachillerato, FP) se mantiene en las de seguimiento.
  const etapa = (N(CONV.q).match(/\b(eso|secundaria|bachillerato|fp|formacion profesional)\b/) || [""])[0];
  const q2e = `${q2} ${etapa}`.trim();
  const nuevos = buscaArticulos(terms(q2e), q2e).slice(0, 5), conCtx = buscaArticulos(terms(ctx), ctx).slice(0, 4);
  // Se conservan los artículos que la respuesta anterior citó, para poder aclarar sobre ellos.
  const citados = previa.resp ? [...new Set([...previa.resp.matchAll(/\[(\d+)\]/g)].map(m => +m[1] - 1))].map(i => previa.fr[i]).filter(Boolean) : previa.fr.slice(0, 3);
  const vistos = new Set(), fr = [];
  for (const f of [...citados.slice(0, 4), ...nuevos.map(h => fragArt(h, q2e)), ...conCtx.map(h => fragArt(h, ctx))]) { const c = claveFrag(f); if (!vistos.has(c) && fr.length < 10) { vistos.add(c); fr.push(f); } }
  CONV.turnos.push({ q: q2.trim(), fr });
  pideTurno(CONV.turnos.length - 1);
}

// ---------- Arranque ----------
if (/[?&]debug\b/.test(location.search)) window.__nd = { buscaArticulos, buscaPuntos, grupos, claves, cercania, articulos, terms, materiasDe, fragArt, fragPunto, porId, fragmentosDe, actualizaciones, normasNombradas };
Promise.all([fetch("data/corpus.json").then(r => r.json()), fetch("data/version.json").then(r => r.json()).catch(() => null)])
  .then(([d, v]) => {
    D = d; ruta(); articulos();
    if (v) $("#ver").textContent = `Datos actualizados el ${new Date(v.generado).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}: ${v.normas} normas y ${v.articulos.toLocaleString("es-ES")} artículos.`;
  })
  .catch(() => { $("#main").innerHTML = `<p class="empty">No se pudo cargar la normativa. Recarga la página.</p>`; });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
