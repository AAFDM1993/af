const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const U = require('../laboratorio/js/parafina-conceptos.js');
const Core = require('../laboratorio/js/parafina-core.js');
const K = require('../laboratorio/js/lab-kit.js');
const carga = (f, n) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';' + n);
const porId = (l, id) => l.filter(x => x && x.id === id)[0];
const bloquea = (c, ids) => ids.forEach(id => assert.equal(K.checkConditions(c, [id]).bloqueado, true, id));

test('parafina unificado: el módulo y la ficha compartida salen de la misma fuente', () => {
  const Chc = require('../laboratorio/js/chc-conceptos.js');
  const fichas = carga('referencia.js', 'REF_AGENTS'), mechs = carga('mecanismos.js', 'MECHS');
  Chc.aplicarAGuia(fichas, mechs);
  const f = porId(fichas, 'termo');
  assert.equal(Core.CONDITIONS, U.CONDICIONES);
  assert.equal(Core.INDICATIONS.length, U.INDICACIONES.length);
  assert.equal(new Set(U.CONDICIONES.map(c => c.id)).size, U.CONDICIONES.length);
  U.CONDICIONES.forEach(c => assert.ok(f.contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  U.parametros().forEach(p => assert.ok(f.params.some(q => q.mode === p.mode && q.time === p.time), p.mode));
  assert.ok(mechs.filter(m => m.num === '13')[0].body.includes(U.MECANISMO[0]));
  assert.ok(U.AGENTES.includes('parafina'));
});

test('parafina: cifras del núcleo y seguridad restrictiva', () => {
  assert.ok(U.parametros()[0].freq.includes('42–52 °C'));
  assert.equal(U.parametros()[0].time, '10–15 min');
  bloquea(U.CONDICIONES, ['herida', 'hongos', 'circulacion', 'neoplasia']);
});
