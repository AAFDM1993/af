const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const U = require('../laboratorio/js/fototerapia-conceptos.js');
const Core = require('../laboratorio/js/fototerapia-core.js');
const K = require('../laboratorio/js/lab-kit.js');
const carga = (f, n) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';' + n);
const porId = (l, id) => l.filter(x => x && x.id === id)[0];
const bloquea = (c, ids) => ids.forEach(id => assert.equal(K.checkConditions(c, [id]).bloqueado, true, id));

test('fototerapia unificada: fichas ir y uv y módulo comparten fuente', () => {
  const fichas = carga('referencia.js', 'REF_AGENTS'), mechs = carga('mecanismos.js', 'MECHS');
  U.aplicarAGuia(fichas, mechs);
  assert.equal(Core.CONDITIONS_IR, U.CONDICIONES_IR);
  assert.equal(Core.CONDITIONS_UV, U.CONDICIONES_UV);
  [['ir', U.CONDICIONES_IR, U.INDICACIONES_IR], ['uv', U.CONDICIONES_UV, U.INDICACIONES_UV]].forEach(([id, c, ind]) => {
    const f = porId(fichas, id);
    assert.equal(f.indicaciones, ind);
    assert.equal(new Set(c.map(x => x.id)).size, c.length);
    c.forEach(x => assert.ok(f.contra.toLowerCase().includes(x.label.toLowerCase()), x.id));
  });
  assert.ok(porId(fichas, 'ir').params[0].freq.includes('60 cm'));
  assert.equal(porId(fichas, 'ir').params[0].time, '10–30 min');
  assert.equal(porId(fichas, 'uv').params[1].freq, '2,5 MED');
  bloquea(U.CONDICIONES_IR, ['sensibilidad', 'neoplasia']);
  bloquea(U.CONDICIONES_UV, ['farmacos', 'porfiria', 'ca-piel']);
  assert.deepEqual(U.AGENTES, ['fototerapia']);
});
