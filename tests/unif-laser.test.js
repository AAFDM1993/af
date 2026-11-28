const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../laboratorio/js/laser-conceptos.js');
const carga = (f, nombre) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';' + nombre);

test('laser unificado: ficha, mecanismo y seguridad salen de la misma fuente', () => {
  const fichas = carga('referencia.js', 'REF_AGENTS'), mechs = carga('mecanismos.js', 'MECHS');
  C.aplicarAGuia(fichas, mechs);
  const f = fichas.filter(x => x.id === 'laser')[0];
  assert.equal(f.indicaciones, C.INDICACIONES);
  assert.equal(f.mecanismo, C.MECANISMO.join('<br><br>'));
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  C.CONDICIONES.forEach(c => assert.ok(f.contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  f.params.forEach(p => ['mode', 'mc', 'freq', 'int', 'time', 'effect'].forEach(k => assert.ok(p[k], p.mode + ' ' + k)));
  const L = require('../laboratorio/js/laser-core.js');
  assert.equal(L.CONDITIONS, C.CONDICIONES);
  assert.equal(f.params.length, Object.keys(L.CLASS_DOSE).length);
  assert.equal(f.params[0].int, '2–4 J/cm²');
  L.FREQ_BANDS.forEach(b => {
    assert.equal(L.classFrequencyEffect(b.min), b.efecto);
    assert.equal(L.classFrequencyEffect(b.max - 1), b.efecto);
  });
  ['ojos', 'neoplasia', 'embarazo', 'hemorragia', 'glandulas', 'tatuajes'].forEach(id => assert.equal(C.CONDICIONES.find(c => c.id === id).nivel, 'contra', id));
});
