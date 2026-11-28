const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('../laboratorio/js/electro-core.js');
const C = require('../laboratorio/js/kotz-conceptos.js');
const Core = require('../laboratorio/js/kotz-core.js');

test('kotz: contrato y lista de seguridad única', () => {
  assert.deepEqual(C.AGENTES, ['kotz']);
  assert.equal(Core.CONDITIONS, C.CONDICIONES);
  assert.ok(C.MECANISMO.length && C.INDICACIONES.length);
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  E.GENERAL_CONDITIONS.forEach(g => assert.equal((C.CONDICIONES.find(c => c.id === g.id) || {}).nivel, 'contra', g.id));
  const lab = fs.readFileSync(path.join(__dirname, '../laboratorio/js/lab-kotz.js'), 'utf8');
  assert.ok(lab.includes('KotzConceptos.INDICACIONES'));
});

test('ficha «rusa»: una sola reescritura con las cifras de Kotz, EMS y VMS', () => {
  const carga = (f, n) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';' + n);
  const fichas = carga('referencia.js', 'REF_AGENTS'), mechs = carga('mecanismos.js', 'MECHS');
  C.aplicarAGuia(fichas, mechs);
  const f = fichas.filter(x => x && x.id === 'rusa')[0];
  const freqs = f.params.map(p => p.freq).join(' | ');
  ['ráfagas 20 Hz', 'ráfagas 100 Hz', '5–20 Hz', '40–80 Hz', '1–200 Hz'].forEach(x => assert.ok(freqs.includes(x), x));
  assert.ok(!JSON.stringify(f.params).includes('ráfagas 50 Hz'));
  C.CONDICIONES.forEach(c => assert.ok(f.contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  ['marcapasos', 'neoplasia', 'embarazo', 'tromboflebitis', 'inflamacion', 'fractura', 'epifisiolisis', 'torax']
    .forEach(id => assert.equal(C.CONDICIONES.find(c => c.id === id).nivel, 'contra', id));
  assert.equal(mechs.filter(m => m.num === '5')[0].body, f.mecanismo);
});
