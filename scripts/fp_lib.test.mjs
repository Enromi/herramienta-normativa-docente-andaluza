import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modulosDe, articulosDe, articulosCitados, seccionesPara, paresCorreccion, aplicaPar, pistas, diffLineas, rdEsDelTitulo } from './fp_lib.mjs';

const P = (t, c = 'parrafo', bq = false, tabla = false) => ({ t, c, bq, tabla });

test('articulado y módulos de un real decreto de título', () => {
  const ps = [P('Artículo 4. Competencia general.', 'articulo'), P('La competencia general consiste en desarrollar aplicaciones.'),
    P('Artículo 5. Competencias.', 'articulo'), P('a) Configurar sistemas.'), P('ANEXO I', 'anexo_num'),
    P('Módulo Profesional: Sistemas informáticos.'), P('Código: 0483'), P('Resultados de aprendizaje y criterios de evaluación.'), P('1. Evalúa sistemas.'), P('a) Se han reconocido los componentes.'),
    P('Módulo Profesional: Bases de Datos.'), P('Código: 0484'), P('1. Reconoce elementos.')];
  const a = articulosDe(ps);
  assert.deepEqual(a.map(x => x.num), ['4', '5']);
  assert.equal(a[0].texto, 'La competencia general consiste en desarrollar aplicaciones.');
  const m = modulosDe(ps);
  assert.deepEqual(Object.keys(m), ['0483', '0484']);
  assert.match(m['0483'].texto, /Se han reconocido/);
});

test('actualización de un título (RD 405/2023): sección propia, artículos y módulos citados', () => {
  const doc = { titulo: 'Real Decreto 405/2023, de 29 de mayo, por el que se actualizan los títulos de Técnico Superior en DAM y DAW', ps: [
    P('Artículo primero. Objeto.', 'articulo'), P('2. Técnico Superior en Desarrollo de Aplicaciones Web, establecido por Real Decreto 686/2010, de 20 de mayo'),
    P('Artículo segundo. Actualización del Real Decreto 450/2010, de 16 de abril.', 'articulo'), P('Uno. El artículo 5 queda redactado como sigue:'), P('«Artículo 5. Competencias.', 'articulo', true), P('a) Otra cosa de DAM.»', 'parrafo', true),
    P('Artículo tercero. Actualización del Real Decreto 686/2010, de 20 de mayo.', 'articulo'), P('Uno. El artículo 5 queda redactado como sigue:'),
    P('«Artículo 5. Competencias profesionales, personales y sociales.', 'articulo', true), P('a) Configurar y explotar sistemas informáticos.', 'parrafo_2', true), P('b) Aplicar técnicas de seguridad.»', 'parrafo', true),
    P('Dos. Se modifica el anexo I en los siguientes términos:'), P('«ANEXO I', 'anexo_num', true), P('Módulos Profesionales', 'anexo_tit', true),
    P('El módulo profesional 0483. Sistemas informáticos queda redactado como sigue:', 'parrafo_2', true),
    P('Módulo Profesional: Sistemas informáticos.', 'parrafo_2', true), P('Equivalencia en créditos ECTS: 10.', 'parrafo', true), P('Código: 0483.', 'parrafo', true), P('1. Evalúa sistemas informáticos nuevos.»', 'parrafo_2', true),
    P('Disposición final primera. Título competencial.', 'articulo'), P('Se dicta al amparo…')] };
  const s = seccionesPara(doc, '686/2010');
  assert.equal(s.modo, 'A');
  const a = articulosCitados(s.ps);
  assert.equal(a.length, 1);
  assert.equal(a[0].num, '5');
  assert.equal(a[0].texto, 'a) Configurar y explotar sistemas informáticos.\nb) Aplicar técnicas de seguridad.');
  const m = modulosDe(s.ps, { todo: true });
  assert.deepEqual(Object.keys(m), ['0483']);
  assert.equal(m['0483'].texto, 'Equivalencia en créditos ECTS: 10.\n1. Evalúa sistemas informáticos nuevos.');
});

test('modificación general por grupos (RD 500/2024)', () => {
  const doc = { titulo: 'Real Decreto 500/2024, de 21 de mayo, por el que se modifican determinados reales decretos', ps: [
    P('Artículo primero. Objeto y ámbito de aplicación.', 'articulo'), P('Dos. Las modificaciones serán de aplicación a:'), P('a) Forman parte de este ámbito:'), P('1.º Real Decreto 1394/2007, de 29 de octubre, Educación infantil.'),
    P('b) Forman parte de este ámbito:'), P('1.º Real Decreto 686/2010, de 20 de mayo, Desarrollo de Aplicaciones Web.'),
    P('Artículo cuarto. Modificación del artículo relativo a los módulos profesionales.', 'articulo'),
    P('Uno. En los reales decretos a que hace referencia el artículo primero.Dos.a), se modifica el artículo 10:'), P('Texto del grupo a.'),
    P('Dos. En los reales decretos a que hace referencia el artículo primero.Dos.b), se modifica el artículo 10:'), P('Texto del grupo b.'),
    P('Artículo quinto. Modificación del artículo relativo al profesorado.', 'articulo'), P('Se modifica en todos los reales decretos.'),
    P('Artículo sexto. Identificación.', 'articulo'), P('Uno. En los reales decretos del artículo primero.Dos, el artículo 2 queda así:'), P('Texto común del apartado Dos.'),
    P('Artículo noveno. Modificación del Real Decreto 1448/2018, de 14 de diciembre.', 'articulo'), P('Se modifica el artículo 3 de ese real decreto.'),
    P('Anexo XIX', 'anexo_num'), P('Real Decreto 686/2010, de 20 de mayo', 'anexo_tit'), P('«ANEXO III', 'anexo_num', true), P('Especialidades del profesorado de DAW', 'anexo_tit', true)] };
  const s = seccionesPara(doc, '686/2010');
  assert.equal(s.modo, 'B');
  const t = s.ps.map(p => p.t).join('\n');
  assert.match(t, /grupo b/);
  assert.doesNotMatch(t, /grupo a/);
  assert.match(t, /todos los reales decretos/);
  assert.match(t, /Texto común del apartado Dos/);
  assert.doesNotMatch(t, /1448\/2018/);
  assert.match(s.anexo.map(p => p.t).join('\n'), /profesorado de DAW/);
});

test('corrección de errores: pares, con comillas anidadas y en varios párrafos', () => {
  const tx = 'Advertidos errores…\nEn la página 36077, en el artículo 9. Objetivos generales:\nDonde dice: «e) Analizar la superficie y rendimientos establecidos, para programar los tratamientos.», debe decir: «e) Analizar la estructura y crecimientos de las masas, para programar los tratamientos.»\nEn la página 36128, módulo profesional «Gestión de montes», código 0690:\nDonde dice:\n«Supervisión:\nUbicación del turno o superficie de corta.\nTratamientos selvícolas.»\nDebe decir:\n«Supervisión:\nIdentificación de los turnos de corta.\nTratamientos selvícolas».';
  const p = paresCorreccion(tx);
  assert.equal(p.length, 2);
  assert.match(p[0].dice, /^e\) Analizar la superficie/);
  assert.match(p[1].debe, /Identificación de los turnos/);
  assert.deepEqual(pistas(p[1].contexto, { '0690': { nombre: 'Gestión de montes' } }), ['m:0690']);
  const textos = { 'a:9': 'Objetivos:\ne) Analizar la superficie y rendimientos establecidos, para programar los tratamientos.\nf) Otro.', 'm:0690': 'Contenidos:\nSupervisión:\nUbicación del turno o superficie de corta.\nTratamientos selvícolas.' };
  assert.equal(aplicaPar(textos, p[0], pistas(p[0].contexto, {})), 'a:9');
  assert.match(textos['a:9'], /estructura y crecimientos/);
  assert.equal(aplicaPar(textos, p[1], ['m:0690']), 'm:0690');
  assert.match(textos['m:0690'], /Identificación de los turnos de corta/);
  assert.doesNotMatch(textos['m:0690'], /Ubicación del turno/);
  const anid = paresCorreccion('En el artículo 2, donde dice: «el módulo de «Proyecto» se cursa», debe decir: «el módulo de «Proyecto intermodular» se cursa».');
  assert.equal(anid[0].debe, 'el módulo de «Proyecto intermodular» se cursa');
});

test('una corrección corta solo se aplica donde señala el contexto y si no es ambigua', () => {
  const t = { 'm:0001': 'a) uno.\nb) dos.', 'm:0002': 'a) uno.' };
  assert.equal(aplicaPar({ ...t }, { dice: 'a) uno.', debe: 'a) UNO.' }, []), null);
  const t2 = { ...t };
  assert.equal(aplicaPar(t2, { dice: 'a) uno.', debe: 'a) UNO.' }, ['m:0002']), 'm:0002');
  assert.equal(t2['m:0002'], 'a) UNO.');
});

test('diferencias línea a línea', () => {
  const d = diffLineas('a\nb\nc', 'a\nB\nc\nd');
  assert.deepEqual(d.map(x => x.tipo + x.t), ['=a', '-b', '+B', '=c', '+d']);
});

test('el real decreto enlazado es el del título', () => {
  assert.ok(rdEsDelTitulo('Real Decreto 651/2017, de 23 de junio, por el que se establece el título de Técnico Superior en Acondicionamiento Físico', 'Técnico Superior en Acondicionamiento Físico'));
  assert.ok(!rdEsDelTitulo('Real Decreto 482/2020, de 7 de abril, por el que se establece el Curso de especialización en panadería y bollería artesanales, y se modifica el Real Decreto 651/2017, por el que se establece el Título de Técnico Superior en Acondicionamiento Físico', 'Técnico Superior en Acondicionamiento Físico'));
  assert.ok(!rdEsDelTitulo('Real Decreto 1153/2021, por el que se establece el curso de especialización en Materiales compuestos en la industria aeroespacial y se fijan los aspectos básicos del currículo, y se modifica el Real Decreto 93/2019, por el que se establece el Curso de especialización en cultivos celulares', 'Curso de especialización en Cultivos celulares'));
});

test('texto citado sin <blockquote>, solo entre comillas', async () => {
  const { leeDiario } = await import('./fp_lib.mjs');
  const xml = `<documento><metadatos><identificador>BOE-A-2023-10393</identificador><titulo>Real Decreto 287/2023</titulo><fecha_publicacion>20230419</fecha_publicacion></metadatos><texto>
  <p class="articulo">Artículo tercero. Actualización del Real Decreto 1689/2007, de 14 de diciembre.</p>
  <p class="parrafo">Uno. El artículo 2 queda redactado del siguiente modo:</p>
  <p class="articulo">«Artículo 2. Identificación.</p><p class="parrafo">Duración: 2000 horas.»</p>
  <p class="parrafo">Dos. Se modifica el anexo I:</p><p class="parrafo">«Módulo profesional: Oficina de farmacia.</p><p class="parrafo">Código: 0099.</p><p class="parrafo">1. Resultado.»</p>
  <p class="articulo">Artículo cuarto. Otra cosa.</p></texto></documento>`;
  const d = leeDiario(xml);
  assert.deepEqual(d.ps.map(p => p.bq), [false, false, true, true, false, true, true, true, false]);
  const s = seccionesPara(d, '1689/2007');
  assert.equal(articulosCitados(s.ps)[0].texto, 'Duración: 2000 horas.');
  assert.deepEqual(Object.keys(modulosDe(s.ps, { todo: true })), ['0099']);
  assert.ok(rdEsDelTitulo('Real Decreto 127/2014, por el que se regulan aspectos específicos de la Formación Profesional Básica', 'Programa Específico en Cocina y Restauración'));
  assert.ok(rdEsDelTitulo('Real Decreto 185/2026, por el que se establece el Curso de especialización de Formación Profesional de Grado Medio en Insecticultura', 'Especialista en Insecticultura'));
});
