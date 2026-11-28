const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../laboratorio/js/ultrasonido-conceptos.js');
const carga = (f, nombre) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';' + nombre);

test('ultrasonido unificado: ficha, mecanismo y seguridad salen de la misma fuente', () => {
  const fichas = carga('referencia.js', 'REF_AGENTS'), mechs = carga('mecanismos.js', 'MECHS');
  C.aplicarAGuia(fichas, mechs);
  const f = fichas.filter(x => x.id === 'us')[0];
  assert.equal(f.indicaciones, C.INDICACIONES);
  assert.equal(f.mecanismo, C.MECANISMO.join('<br><br>'));
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  C.CONDICIONES.forEach(c => assert.ok(f.contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  f.params.forEach(p => ['mode', 'mc', 'freq', 'int', 'time', 'effect'].forEach(k => assert.ok(p[k], p.mode + ' ' + k)));
  const U = require('../laboratorio/js/us-core.js');
  assert.equal(U.CONDITIONS, C.CONDICIONES);
  assert.equal(f.dosage_calculator, true);
  assert.equal(mechs.filter(x => x.num === '3')[0].body, f.mecanismo);
  U.PHASES.forEach((p, i) => {
    assert.ok(f.params[i].int.startsWith(String(p.wcm2[0]).replace('.', ',')));
    assert.ok(U.phaseLabel((p.wcm2[0] + p.wcm2[1]) / 2).startsWith(p.nombre));
  });
  ['neoplasia', 'embarazo', 'marcapasos', 'tromboflebitis', 'protesis-metal', 'epifisis'].forEach(id => assert.equal(C.CONDICIONES.find(c => c.id === id).nivel, 'contra', id));
});
