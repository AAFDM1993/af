const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const U = require('../laboratorio/js/hidroterapia-conceptos.js');
const Core = require('../laboratorio/js/hidroterapia-core.js');
const K = require('../laboratorio/js/lab-kit.js');
const carga = (f, n) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';' + n);
const porId = (l, id) => l.filter(x => x && x.id === id)[0];
const bloquea = (c, ids) => ids.forEach(id => assert.equal(K.checkConditions(c, [id]).bloqueado, true, id));

test('hidroterapia unificada: ficha y módulo comparten fuente', () => {
  const fichas = carga('referencia.js', 'REF_AGENTS'), mechs = carga('mecanismos.js', 'MECHS');
  U.aplicarAGuia(fichas, mechs);
  const f = porId(fichas, 'hidro');
  assert.equal(Core.CONDITIONS, U.CONDICIONES);
  assert.equal(f.indicaciones, U.INDICACIONES);
  assert.equal(f.params.length, Core.MODALITIES.length);
  assert.equal(f.params[0].freq, '35–37 °C');
  assert.equal(new Set(U.CONDICIONES.map(c => c.id)).size, U.CONDICIONES.length);
  U.CONDICIONES.forEach(c => assert.ok(f.contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  bloquea(U.CONDICIONES, ['inflamacion-aguda', 'hubbard-heridas', 'incontinencia', 'fobia']);
  assert.equal(Core.evaluateModality({ indication: 'espasticidad', modality: 'hubbard' }).veredicto, 'adecuada');
  assert.deepEqual(U.AGENTES, ['hidroterapia']);
});
