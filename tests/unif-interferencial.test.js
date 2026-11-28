const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const carga = (f, v) => new Function(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';return ' + v)();
const porId = (l, id) => l.filter(x => x.id === id)[0];

test('interferencial unificado: ficha y laboratorio salen de la misma fuente', () => {
  const C = require('../laboratorio/js/interferencial-conceptos.js');
  const Core = require('../laboratorio/js/interferencial-core.js');
  const fichas = carga('referencia.js', 'REF_AGENTS').filter(Boolean), mechs = carga('mecanismos.js', 'MECHS');
  C.aplicarAGuia(fichas, mechs);
  assert.equal(Core.CONDITIONS, C.CONDICIONES);
  assert.equal(porId(fichas, 'inter').indicaciones, C.INDICACIONES);
  ["inter"].forEach(i => assert.equal(porId(fichas, i).freq_extra, null));
  ["2"].forEach(n => assert.ok(mechs.find(m => m.num === n).body.includes('<strong>')));
  C.CONDICIONES.filter(c => !/iontoforesis/.test(c.label)).forEach(c => ["inter"].forEach(i =>
    assert.ok(porId(fichas, i).contra.toLowerCase().includes(c.label.toLowerCase()), i + ' ' + c.id)));
  ["marcapasos","neoplasia","tromboflebitis","embarazo","seno-carotideo","cardiopatia","laringe","mucosas","hipersensibilidad","heridas","isquemia","epilepsia","anestesia"].forEach(i => assert.equal(C.CONDICIONES.find(c => c.id === i).nivel, 'contra', i));
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  const p = porId(fichas, 'inter').params;
  assert.equal(p.length, Core.TABLE.length);
  assert.equal(p[0].freq, 'AMF 1–10 Hz');
  assert.equal(p[0].time, '10–15 min');
  assert.equal(C.CONDICIONES.find(c => c.id === 'implantes').nivel, 'contra');
});
