import { test } from 'node:test';
import assert from 'node:assert/strict';
import { troceaArticulos, quitaRuidoBoja, normaDeNota, extraeRedaccion, normaliza } from './lib.mjs';

test('trocea artículos y disposiciones, y se detiene en el anexo', () => {
  const t = `Preámbulo del decreto.\nArtículo 1. Objeto.\nEl presente decreto tiene por objeto\nestablecer la ordenación.\nArtículo 2. Ámbito de aplicación.\nSe aplica a los centros.\nArtículo 3 bis. Otra cosa.\nTexto.\nDisposición final primera. Entrada en vigor.\nAl día siguiente.\nANEXO I\nArtículo 99. No debe salir.`;
  const a = troceaArticulos(t);
  assert.deepEqual(a.map(x => x.ref), ['Artículo 1', 'Artículo 2', 'Artículo 3 bis', 'Disposición final primera']);
  assert.equal(a[0].titulo, 'Objeto');
  assert.equal(a[0].texto, 'El presente decreto tiene por objeto establecer la ordenación.');
});

test('quita cabeceras de página del BOJA', () => {
  const t = 'Artículo 1. Objeto.\nNúmero 90 - Lunes, 15 de mayo de 2023 página 8471/3\n00283504\nTexto.';
  assert.equal(quitaRuidoBoja(t), 'Artículo 1. Objeto.\nTexto.');
});

test('ordinales compuestos, bis, citas en minúscula e índice inicial', () => {
  const t = `ÍNDICE\nArtículo 1. Objeto.\nArtículo 2. Ámbito.\nArtículo 1. Objeto.\nEsta orden regula\nla evaluación en su\nProyecto educativo.\nArtículo 2. Ámbito.\nSe aplica según el\nartículo 149 de la Constitución.\nArtículo 2 bis. Añadido.\nTexto bis.\nDisposición final vigésima primera. Vigor.\nAl día siguiente.`;
  const a = troceaArticulos(t);
  assert.deepEqual(a.map(x => x.ref), ['Artículo 1', 'Artículo 2', 'Artículo 2 bis', 'Disposición final vigésima primera']);
  assert.equal(a[0].texto, 'Esta orden regula la evaluación en su Proyecto educativo.');
  assert.match(a[1].texto, /artículo 149/);
});

test('nombre de la norma modificadora a partir de la nota del BOE', () => {
  assert.equal(normaDeNota('Se modifica por el art. único.10 de la Ley Orgánica 3/2020, de 29 de diciembre. Ref. BOE-A-2020-17264'), 'Ley Orgánica 3/2020, de 29 de diciembre');
  assert.equal(normaDeNota('Se modifica el apartado 2 por el Real Decreto 984/2021, de 16 de noviembre. Ref. BOE-A-2021-18812'), 'Real Decreto 984/2021, de 16 de noviembre');
  assert.equal(normaDeNota('Se declara inconstitucional y nulo el segundo párrafo por Sentencia del TC 55/2018, de 24 de mayo. Ref. BOE-A-2018-8574'), 'Sentencia del TC 55/2018, de 24 de mayo');
  assert.equal(normaDeNota('Sin referencia'), null);
});

test('extrae la nueva redacción de un artículo modificado', () => {
  const t = 'Artículo único. Modificación de la Orden de 20 de febrero de 2020.\nEl apartado 2 del artículo 4 queda redactado del siguiente modo:\n«2. El número máximo de alumnos por unidad será el que\nse establezca cada curso.»\nDisposición final única.';
  assert.equal(extraeRedaccion(t, 'Artículo 4'), '2. El número máximo de alumnos por unidad será el que se establezca cada curso.');
  assert.equal(extraeRedaccion(t, 'Artículo 5'), null);
});

test('reconoce normas del catálogo citadas en el título de otra disposición', async () => {
  const { patronesCatalogo, citaCatalogo } = await import('./lib.mjs');
  const p = patronesCatalogo([
    { id: 'd327', titulo: 'Decreto 327/2010, de 13 de julio, por el que se aprueba el Reglamento Orgánico', estado: 'vigente' },
    { id: 'o-conv', titulo: 'Orden de 20 de junio de 2011, por la que se adoptan medidas', estado: 'vigente' },
  ]);
  assert.deepEqual(p.map(x => x.nombre), ['Decreto 327/2010', 'Orden de 20 de junio de 2011']);
  assert.deepEqual(citaCatalogo('Decreto 5/2027, por el que se modifica el Decreto 327/2010, de 13 de julio', p).map(x => x.id), ['d327']);
  assert.deepEqual(citaCatalogo('Orden de 3 de mayo de 2027, por la que se modifica la Orden de 20 de junio de 2011', p).map(x => x.id), ['o-conv']);
  assert.deepEqual(citaCatalogo('Decreto 32/2010, sobre otra materia', p), []);
  assert.deepEqual(citaCatalogo('Resolución de 9 de abril de 2026, sobre evaluación de asesores, según lo dispuesto en el Decreto 327/2010, por el que se regula el desarrollo', p), []);
});

test('con anexos: true, cada anexo es una sección (protocolos)', () => {
  const t = `Artículo 1. Objeto.\nTexto uno.\nArtículo 2. Protocolos.\nSe aplican los protocolos.\nANEXO I\nProtocolo de actuación en supuestos de acoso escolar\nPaso 1. Identificación.\nArtículo 3 de otra norma citada.\nANEXO II\nProtocolo de maltrato infantil\nPaso 1.`;
  assert.deepEqual(troceaArticulos(t).map(x => x.ref), ['Artículo 1', 'Artículo 2']);
  const a = troceaArticulos(t, { anexos: true });
  assert.deepEqual(a.map(x => x.ref), ['Artículo 1', 'Artículo 2', 'Anexo I', 'Anexo II']);
  assert.equal(a[2].titulo, 'Protocolo de actuación en supuestos de acoso escolar');
  assert.match(a[2].texto, /Paso 1/);
});

test('trocea instrucciones por apartados ordinales o epígrafes numerados en mayúsculas', () => {
  const t = 'INSTRUCCIONES DE 4 DE DICIEMBRE DE 2023\nPreámbulo.\nPRIMERA. Objeto.\nTexto uno.\nSegunda.- Ámbito.\n1. El centro hará algo.\n2. DETECCIÓN DEL ALUMNADO\nTexto dos.\nANEXO I\nModelo';
  const a = troceaArticulos(t, { secciones: true });
  assert.deepEqual(a.map(x => x.ref), ['Primera', 'Segunda', 'Apartado 2']);
  assert.equal(a[1].titulo, 'Ámbito');
  assert.match(a[1].texto, /El centro hará algo/);
});

test('detecta en el cuerpo de un decreto ómnibus las normas del catálogo que modifica', async () => {
  const { patronesCatalogo, citaCuerpo, OMNIBUS } = await import('./lib.mjs');
  const p = patronesCatalogo([
    { id: 'd327', titulo: 'Decreto 327/2010, de 13 de julio, por el que se aprueba el Reglamento Orgánico', estado: 'vigente' },
    { id: 'd301', titulo: 'Decreto 301/2009, de 14 de julio, por el que se regula el calendario', estado: 'vigente' },
    { id: 'd93', titulo: 'Decreto 93/2013, de 27 de agosto, por el que se regula la formación inicial', estado: 'vigente' },
  ]);
  assert.ok(OMNIBUS.test(normaliza('Decreto 483/2026, de medidas de simplificación administrativa')));
  assert.ok(!OMNIBUS.test(normaliza('Orden de 3 de mayo de 2026, por la que se convocan premios')));
  const cuerpo = `Artículo quinto. Modificación del Decreto 327/2010, de 13 de julio.\nEl artículo 5 queda redactado como sigue: «…»\n` +
    `Artículo sexto. Modificación del Decreto 301/2009, de 14 de julio.\nSe suprime el apartado 3 del artículo 16.\n` +
    `${'x '.repeat(200)}Según el Decreto 93/2013, de 27 de agosto, la formación del profesorado se organiza en centros.`;
  assert.deepEqual(citaCuerpo(cuerpo, p).map(x => x.id), ['d327', 'd301']);
});

test('con subapartados, los epígrafes 2.1 / 2.1.1 también cortan (protocolos largos)', () => {
  const t = 'INSTRUCCIONES DE 8 DE MARZO DE 2017\nPrimera. Objeto.\nTexto.\n2. DETECCIÓN DEL ALUMNADO\nIntro.\n2.1. Detección en el primer ciclo.\nUno.\n2.1.1.Protocolo de detección\nDos, con 3.5 horas.\n';
  const a = troceaArticulos(t, { secciones: true, subapartados: true });
  assert.deepEqual(a.map(x => x.ref), ['Primera', 'Apartado 2', 'Apartado 2.1', 'Apartado 2.1.1']);
  assert.equal(a[3].titulo, 'Protocolo de detección');
});

test('trocea los módulos profesionales del XML de un real decreto de título de FP', async () => {
  const { modulosDeXml } = await import('./fetch_fp.mjs');
  const xml = `<documento><metadatos><titulo>Real Decreto 1/2099, por el que se establece el título de Técnico en Pruebas.</titulo></metadatos>
  <analisis><referencias><texto>no es el cuerpo</texto></referencias></analisis>
  <texto><p class="articulo">Artículo 1. Objeto.</p><p class="parrafo">Módulo profesional: Esto no es un anexo.</p>
  <p class="anexo_num">ANEXO I</p><p class="anexo_tit">Módulos profesionales</p>
  <p class="parrafo_2">Módulo profesional: Primeros auxilios.</p><p class="parrafo">Código: 0020.</p>
  <p class="parrafo_2">1. Realiza la valoración inicial.</p><p class="parrafo_2">Criterios de evaluación:</p><p class="parrafo">a) Se ha asegurado la zona.</p>
  <p class="parrafo_2">Módulo profesional: Formación y orientación laboral.</p><p class="parrafo">Código: 1709.</p><p class="parrafo">Contenidos básicos:</p>
  <p class="anexo_num">ANEXO II</p><p class="parrafo">Espacios formativos.</p></texto></documento>`;
  const r = modulosDeXml(xml);
  assert.match(r.titulo, /Técnico en Pruebas/);
  assert.deepEqual(Object.keys(r.modulos).sort(), ['0020', '1709']);
  assert.equal(r.modulos['0020'].nombre, 'Primeros auxilios');
  assert.match(r.modulos['0020'].texto, /a\) Se ha asegurado la zona/);
  assert.doesNotMatch(r.modulos['1709'].texto, /Espacios/);
});

test('reconoce el anexo I aunque no lleve la clase «anexo_num» (RD 1688/2011)', async () => {
  const { modulosDeXml } = await import('./fetch_fp.mjs');
  const xml = `<documento><metadatos><titulo>RD</titulo></metadatos><texto>
  <p class="parrafo">Los módulos del anexo I se imparten…</p>
  <p class="anexo">ANEXO I</p><p class="normal">Módulos Profesionales</p>
  <p class="normal">Módulo Profesional: Marketing en la actividad comercial.</p><p class="pie de página">Código: 1226</p>
  <p class="normal">1. Caracteriza el marketing.</p>
  <p class="anexo_num">ANEXO II</p><p class="normal">Espacios.</p></texto></documento>`;
  const r = modulosDeXml(xml);
  assert.deepEqual(Object.keys(r.modulos), ['1226']);
  assert.doesNotMatch(r.modulos['1226'].texto, /Espacios/);
});

test('admite el código en la misma línea del módulo o seguido de texto', async () => {
  const { modulosDeXml } = await import('./fetch_fp.mjs');
  const xml = `<documento><metadatos><titulo>RD</titulo></metadatos><texto>
  <p class="anexo_num">ANEXO I</p>
  <p class="centro_negrita">Módulo Profesional: Fundamentos Agronómicos. Código: 0404</p><p class="normal">1. Caracteriza.</p>
  <p class="NBC_SUBCAPITULO">Módulo profesional: Moda y tendencias</p><p class="RBC">Código: 0264 Resultados de aprendizaje y criterios de evaluación</p>
  <p class="normal">Módulo profesional: Viejo.</p><p class="normal">Código: 386.</p><p class="normal">a) algo</p></texto></documento>`;
  const r = modulosDeXml(xml);
  assert.deepEqual(Object.keys(r.modulos).sort(), ['0264', '0386', '0404']);
  assert.match(r.modulos['0264'].texto, /^Resultados de aprendizaje/);
  assert.equal(r.modulos['0404'].nombre, 'Fundamentos Agronómicos');
});

test('lee los módulos citados dentro de <blockquote> en los RD que actualizan un título', async () => {
  const { modulosDeXml } = await import('./fetch_fp.mjs');
  const xml = `<documento><metadatos><titulo>RD 403/2023</titulo></metadatos><texto>
  <p class="parrafo">Siete. Se modifica el anexo I en los siguientes términos:</p>
  <blockquote><p class="parrafo_2">Módulo profesional: Botánica agronómica.</p><p class="parrafo">Código: 0690.</p><p class="parrafo">1. Identifica.</p>
  <table><tr><td><p>Espacio formativo</p></td></tr></table></blockquote>
  <p class="parrafo">Disposición final primera.</p></texto></documento>`;
  const r = modulosDeXml(xml);
  assert.deepEqual(Object.keys(r.modulos), ['0690']);
  assert.doesNotMatch(r.modulos['0690'].texto, /Espacio formativo|Disposición/);
});

test('extrae la redacción cuando el artículo entero va entre comillas sin verbo delante', () => {
  const t = 'Artículo único. Modificación de la Orden de 20 de junio de 2011.\nSe modifica en los siguientes términos:\nUno. «Artículo 14. Actuación ante conductas de acoso escolar.\nDe conformidad con el Decreto 19/2007, los protocolos figuran en los Anexos I, II, III, IV y VIII, respectivamente».\nDos. Se añade un Anexo VIII.';
  assert.match(extraeRedaccion(t, 'Artículo 14'), /^Artículo 14\. Actuación ante conductas de acoso escolar\.\sDe conformidad[^]*respectivamente$/);
  assert.equal(extraeRedaccion(t, 'Artículo 15'), null);
});
