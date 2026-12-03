import { test } from 'node:test';
import assert from 'node:assert/strict';
import { troceaArticulos, quitaRuidoBoja } from './lib.mjs';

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
