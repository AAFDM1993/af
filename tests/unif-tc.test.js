const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../laboratorio/js/tc-conceptos.js');
const carga = (f, nombre) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';' + nombre);

test('tc unificado: ficha, mecanismo y seguridad salen de la misma fuente', () => {
  const fichas = carga('referencia.js', 'REF_AGENTS'), mechs = carga('mecanismos.js', 'MECHS');
  C.aplicarAGuia(fichas, mechs);
  const f = fichas.filter(x => x.id === 'tc')[0];
  assert.equal(f.indicaciones, C.INDICACIONES);
  assert.equal(f.mecanismo, C.MECANISMO.join('<br><br>'));
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  C.CONDICIONES.forEach(c => assert.ok(f.contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  f.params.forEach(p => ['mode', 'mc', 'freq', 'int', 'time', 'effect'].forEach(k => assert.ok(p[k], p.mode + ' ' + k)));
  const U = require('../laboratorio/js/ultrasonido-conceptos.js'), T = require('../laboratorio/js/tens-conceptos.js');
  U.CONDICIONES.concat(T.CONDICIONES).forEach(c => {
    const m = C.CONDICIONES.find(x => x.id === c.id);
    assert.ok(m, c.id);
    if (c.nivel === 'contra') assert.equal(m.nivel, 'contra', c.id);
  });
});
