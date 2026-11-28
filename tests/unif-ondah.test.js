const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const carga = (f, v) => new Function(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';return ' + v)();
const porId = (l, id) => l.filter(x => x.id === id)[0];

test('ondah unificado: ficha sale de la misma fuente', () => {
  const C = require('../laboratorio/js/ondah-conceptos.js');
  const fichas = carga('referencia.js', 'REF_AGENTS').filter(Boolean), mechs = carga('mecanismos.js', 'MECHS');
  C.aplicarAGuia(fichas, mechs);
  assert.equal(porId(fichas, 'ondah').indicaciones, C.INDICACIONES);
  ["ondah"].forEach(i => assert.equal(porId(fichas, i).freq_extra, null));
  ["10"].forEach(n => assert.ok(mechs.find(m => m.num === n).body.includes('<strong>')));
  C.CONDICIONES.filter(c => !/iontoforesis/.test(c.label)).forEach(c => ["ondah"].forEach(i =>
    assert.ok(porId(fichas, i).contra.toLowerCase().includes(c.label.toLowerCase()), i + ' ' + c.id)));
  ["marcapasos","neoplasia","tromboflebitis","embarazo","seno-carotideo","cardiopatia","laringe","mucosas","hipersensibilidad","heridas","isquemia","epilepsia","anestesia"].forEach(i => assert.equal(C.CONDICIONES.find(c => c.id === i).nivel, 'contra', i));
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  assert.deepEqual(C.AGENTES, []);
  assert.ok(!/BDNF|\d+ ?%/.test(JSON.stringify([porId(fichas, 'ondah').indicaciones, porId(fichas, 'ondah').mecanismo, porId(fichas, 'ondah').evidencia])));
});
