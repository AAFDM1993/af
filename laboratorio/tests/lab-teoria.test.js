const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/lab-teoria.js');

test('esTeoria: solo cuadros de texto fijo', () => {
  assert.equal(T.esTeoria('tens', 'Tipos de TENS', false, false), true);
  assert.equal(T.esTeoria('tens', 'Aplicación', true, false), false);
  assert.equal(T.esTeoria('tens', 'Diagrama', false, true), false);
  assert.equal(T.esTeoria('tens', 'Convencional (alta frecuencia, sensorial)', false, false), false);
  assert.equal(T.esTeoria('ultrasonido', 'Caso clínico', false, false), false);
  assert.equal(T.esTeoria('ultrasonido', 'Lecturas', false, false), false);
  assert.equal(T.esTeoria('galvanica', 'Mecanismo', false, false), false);
  assert.equal(T.esTeoria('tens', 'Mecanismo', false, false), true);
  assert.equal(T.esTeoria('tens', '', false, false), false);
});

test('lo que ya está en la ficha se marca como repetido', () => {
  assert.equal(T.repetidoEnFicha('Indicaciones'), true);
  assert.equal(T.repetidoEnFicha('Técnica'), false);
});
