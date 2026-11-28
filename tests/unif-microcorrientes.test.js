const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('../laboratorio/js/electro-core.js');
const C = require('../laboratorio/js/microcorrientes-conceptos.js');
const Core = require('../laboratorio/js/microcorrientes-core.js');

test('microcorrientes: contrato y lista de seguridad única', () => {
  assert.deepEqual(C.AGENTES, ['microcorrientes']);
  assert.equal(Core.CONDITIONS, C.CONDICIONES);
  assert.ok(C.MECANISMO.length && C.INDICACIONES.length);
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  E.GENERAL_CONDITIONS.forEach(g => assert.equal((C.CONDICIONES.find(c => c.id === g.id) || {}).nivel, 'contra', g.id));
  const lab = fs.readFileSync(path.join(__dirname, '../laboratorio/js/lab-microcorrientes.js'), 'utf8');
  assert.ok(lab.includes('MicrocorrientesConceptos.INDICACIONES'));
});
