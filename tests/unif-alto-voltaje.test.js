const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const carga = (f, v) => new Function(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';return ' + v)();
const porId = (l, id) => l.filter(x => x.id === id)[0];

test('alto-voltaje unificado: ficha y laboratorio salen de la misma fuente', () => {
  const C = require('../laboratorio/js/alto-voltaje-conceptos.js');
  const Core = require('../laboratorio/js/alto-voltaje-core.js');
  const fichas = carga('referencia.js', 'REF_AGENTS').filter(Boolean), mechs = carga('mecanismos.js', 'MECHS');
  C.aplicarAGuia(fichas, mechs);
  assert.equal(Core.CONDITIONS, C.CONDICIONES);
  assert.equal(porId(fichas, 'hvpc').indicaciones, C.INDICACIONES);
  ["hvpc"].forEach(i => assert.equal(porId(fichas, i).freq_extra, null));
  ["11"].forEach(n => assert.ok(mechs.find(m => m.num === n).body.includes('<strong>')));
  C.CONDICIONES.filter(c => !/iontoforesis/.test(c.label)).forEach(c => ["hvpc"].forEach(i =>
    assert.ok(porId(fichas, i).contra.toLowerCase().includes(c.label.toLowerCase()), i + ' ' + c.id)));
  ["marcapasos","neoplasia","tromboflebitis","embarazo","seno-carotideo","cardiopatia","laringe","mucosas","hipersensibilidad","heridas","isquemia","epilepsia","anestesia"].forEach(i => assert.equal(C.CONDICIONES.find(c => c.id === i).nivel, 'contra', i));
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  const p = porId(fichas, 'hvpc').params;
  assert.deepEqual(p.map(x => [x.freq, x.time]), [['50–120 Hz', '20 min'], ['2–15 Hz', '10 min']]);
});
