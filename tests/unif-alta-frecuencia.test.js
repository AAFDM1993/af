const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const U = require('../laboratorio/js/alta-frecuencia-conceptos.js');
const Core = require('../laboratorio/js/alta-frecuencia-core.js');
const { buscarAgente, bloquesSeguridad } = require('../js/agentes.js');
const lee = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('la ficha sale del núcleo y no se duplica', () => {
  const fichas = vm.runInNewContext(lee('js/referencia.js') + ';REF_AGENTS');
  U.aplicarAGuia(fichas, []); U.aplicarAGuia(fichas, []);
  const f = fichas.filter(x => x && x.id === 'altaf');
  assert.equal(f.length, 1);
  assert.equal(U.CONDICIONES, Core.CONDITIONS);
  U.CONDICIONES.forEach(c => assert.ok(f[0].contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  assert.equal(f[0].params.length, 10);
  assert.ok(f[0].params.some(p => p.int.includes('50–75 W') && p.time.includes('7–10 min')));
  assert.equal(bloquesSeguridad(f[0].contra).length, 4);
});

test('el agente aparece en la guía y sus scripts se cargan en orden', () => {
  assert.equal(buscarAgente('alta-frecuencia').lab, 'alta-frecuencia');
  assert.deepEqual(buscarAgente('alta-frecuencia').fichas, ['altaf']);
  assert.ok(/AltaFrecuenciaConceptos/.test(lee('js/app.js')));
  const h = lee('index.html');
  const i = h.indexOf('alta-frecuencia-core.js'), j = h.indexOf('alta-frecuencia-conceptos.js');
  assert.ok(i > 0 && j > i && h.indexOf('js/agentes.js') > j);
});

test('el módulo se registra en el laboratorio', () => {
  const ctx = { console };
  vm.createContext(ctx);
  ['lab-core', 'lab-kit', 'alta-frecuencia-core', 'alta-frecuencia-conceptos', 'lab-alta-frecuencia-esquemas', 'lab-alta-frecuencia-equipo', 'lab-alta-frecuencia']
    .forEach(n => vm.runInContext(lee('laboratorio/js/' + n + '.js').replace(/if \(typeof module[^\n]*/g, ''), ctx));
  const def = vm.runInContext("LabCore.getDef('alta-frecuencia')", ctx);
  ['Práctica libre', 'Equipo y paciente', 'Paciente', 'Seguridad'].forEach(t => assert.ok(def.html.includes(t), t));
  const h = lee('laboratorio/index.html');
  assert.ok(h.indexOf('js/lab-alta-frecuencia-equipo.js') > 0 && h.indexOf('js/lab-alta-frecuencia.js') > h.indexOf('js/lab-alta-frecuencia-equipo.js'));
  assert.ok(h.indexOf('js/lab-alta-frecuencia-esquemas.js') > 0 && h.indexOf('js/lab-alta-frecuencia.js') > h.indexOf('js/lab-alta-frecuencia-esquemas.js'));
});
