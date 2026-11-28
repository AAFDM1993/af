const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const carga = (f, v) => new Function(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';return ' + v)();
const porId = (l, id) => l.filter(x => x.id === id)[0];

test('galvanica unificado: ficha y laboratorio salen de la misma fuente', () => {
  const C = require('../laboratorio/js/galvanica-conceptos.js');
  const Core = require('../laboratorio/js/galvanica-core.js');
  const fichas = carga('referencia.js', 'REF_AGENTS').filter(Boolean), mechs = carga('mecanismos.js', 'MECHS');
  C.aplicarAGuia(fichas, mechs);
  assert.equal(Core.CONDITIONS, C.CONDICIONES);
  assert.equal(porId(fichas, 'galv').indicaciones, C.INDICACIONES);
  ["galv","trabert"].forEach(i => assert.equal(porId(fichas, i).freq_extra, null));
  ["8","12"].forEach(n => assert.ok(mechs.find(m => m.num === n).body.includes('<strong>')));
  C.CONDICIONES.filter(c => !/iontoforesis/.test(c.label)).forEach(c => ["galv","trabert"].forEach(i =>
    assert.ok(porId(fichas, i).contra.toLowerCase().includes(c.label.toLowerCase()), i + ' ' + c.id)));
  ["marcapasos","neoplasia","tromboflebitis","embarazo","seno-carotideo","cardiopatia","laringe","mucosas","hipersensibilidad","heridas","isquemia","epilepsia","anestesia"].forEach(i => assert.equal(C.CONDICIONES.find(c => c.id === i).nivel, 'contra', i));
  assert.equal(new Set(C.CONDICIONES.map(c => c.id)).size, C.CONDICIONES.length);
  const g = porId(fichas, 'galv'), t = porId(fichas, 'trabert');
  assert.equal(g.params[0].int, '0,1–0,2 mA/cm² de electrodo');
  assert.ok(g.params[0].time.startsWith('15–20 min'));
  assert.equal(t.params[0].freq, '143 Hz');
  assert.equal(t.params[0].int, 'Hasta 10 mA');
  assert.equal(t.params[0].time, '10 min');
  assert.equal(t.indicaciones, C.INDICACIONES_TRABERT);
  assert.ok(!/iontoforesis/i.test(t.contra));
  assert.ok(/iontoforesis/i.test(g.contra));
  assert.equal(Core.evaluateGalvanic({ areaCm2: 48, mA: 9.6, minutes: Core.DOSIS.minutos[1] }).veredicto, 'ok');
  assert.equal(Core.evaluateTrabert({ pulseMs: 2, pauseMs: 5, mA: Core.TRABERT.maxMA, minutes: Core.TRABERT.minutos }).veredicto, 'ok');
});
