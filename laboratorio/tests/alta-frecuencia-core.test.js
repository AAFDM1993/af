const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/alta-frecuencia-core.js');
const base = { agente: 'ondacorta', fase: 'cronico', metodo: 'capacitivo', emision: 'continua', dosis: 4, minutos: 15 };
const calor = o => C.calor(Object.assign({}, base, o));

test('seguridad: listas por agente', () => {
  const contra = a => C.condicionesDe(a).filter(c => c.nivel === 'contra').map(c => c.id);
  assert.equal(contra('tecar').length, 16);
  assert.equal(contra('ondacorta').length, 17);
  assert.equal(contra('microondas').length, 20);
  assert.ok(contra('microondas').includes('diu') && !contra('ondacorta').includes('diu'));
  assert.equal(C.CONDITIONS.length, 27);
  assert.equal(new Set(C.CONDITIONS.map(c => c.id)).size, 27);
  C.CONDITIONS.forEach(c => assert.ok(c.label && c.por && c.agentes.length, c.id));
});

test('calor: capacitivo calienta grasa, inductivo músculo', () => {
  const cap = calor({}), ind = calor({ metodo: 'inductivo' });
  assert.ok(cap.grasa > cap.musculo && ind.musculo > ind.grasa);
});

test('calor: dosis, pulsado, profundidad y colocación', () => {
  assert.ok(calor({ dosis: 1 }).grasa < calor({}).grasa);
  assert.ok(calor({ emision: 'pulsada' }).grasa < calor({}).grasa);
  assert.ok(calor({ colocacion: 'coplanar' }).musculo < calor({}).musculo);
  const mo = mhz => calor({ agente: 'microondas', mhz, potenciaW: 240 });
  assert.ok(mo(915).musculo > mo(2450).musculo);
  const te = o => calor(Object.assign({ agente: 'tecar', potenciaW: 400 }, o));
  assert.ok(te({ metodo: 'resistivo' }).tendon > te({}).tendon);
  assert.ok(te({ rango: 'superficial' }).piel > te({ rango: 'profundo' }).piel);
  Object.values(te({ potenciaW: 9999, rango: 'profundo' })).forEach(v => assert.ok(v >= 0 && v <= 3));
});

test('sesion: ignora lo que no corresponde al agente', () => {
  assert.equal(C.sesion({ agente: 'tecar', metodo: 'inductivo' }).metodo, 'capacitivo');
  assert.equal(C.sesion({ agente: 'microondas', metodo: 'resistivo' }).metodo, null);
  assert.equal(C.sesion({ agente: 'ondacorta', metodo: 'inductivo', colocacion: 'coplanar' }).colocacion, null);
});
