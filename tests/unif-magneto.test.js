const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../laboratorio/js/magneto-conceptos.js');
const carga = (f, nombre) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';' + nombre);

test('magneto unificado: ficha, mecanismo y seguridad salen de la misma fuente', () => {
  const fichas = carga('referencia.js', 'REF_AGENTS'), mechs = carga('mecanismos.js', 'MECHS');
  C.aplicarAGuia(fichas, mechs);
  const f = fichas.filter(x => x.id === 'mag')[0];
  assert.equal(f.indicaciones, C.INDICACIONES);
  assert.equal(f.mecanismo, C.MECANISMO.join('<br><br>'));
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  C.CONDICIONES.forEach(c => assert.ok(f.contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  f.params.forEach(p => ['mode', 'mc', 'freq', 'int', 'time', 'effect'].forEach(k => assert.ok(p[k], p.mode + ' ' + k)));
  const M = require('../laboratorio/js/magneto-core.js');
  assert.equal(M.CONDITIONS, C.CONDICIONES);
  assert.equal(f.params.length, 2 + M.PATHOLOGIES.length);
  assert.equal(f.params[0].int, '40–100 G');
  assert.equal(f.params[1].int, '0–40 G');
  ['marcapasos', 'embarazo', 'viral', 'micosis', 'hipotension', 'hemorragia', 'tumor', 'tuberculosis'].forEach(id => assert.equal(C.CONDICIONES.find(c => c.id === id).nivel, 'contra', id));
});
