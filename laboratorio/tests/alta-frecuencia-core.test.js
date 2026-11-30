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

const ev = o => C.evaluar(Object.assign({}, base, o));
const ids = r => r.alertas.map(a => a.id);

test('rangos de la clase', () => {
  assert.deepEqual(C.rangoDe('microondas', 'agudo').potenciaW, [50, 75]);
  assert.deepEqual(C.rangoDe('tecar', 'cronico').potenciaW, [120, 400]);
  assert.deepEqual(C.rangoDe('ondacorta', 'subagudo').dosis, [2, 3]);
  assert.deepEqual(C.rangoDe('tecar', 'agudo', true).minutos, [5, 19]);
});

test('los límites del rango son correctos', () => {
  [50, 75].forEach(w => [7, 10].forEach(m =>
    assert.equal(ev({ agente: 'microondas', fase: 'agudo', potenciaW: w, minutos: m, distanciaCm: 5 }).veredicto, 'ok')));
  [60, 120].forEach(w => assert.equal(ev({ agente: 'tecar', fase: 'subagudo', potenciaW: w, minutos: 20 }).veredicto, 'ok'));
});

test('sesión correcta: mejora', () => {
  const r = ev({ dosis: 3 });
  assert.equal(r.veredicto, 'ok');
  assert.equal(r.paciente.evolucion, 'mejora');
  assert.equal(r.paciente.piel, 'eritema leve');
});

test('consecuencias', () => {
  ['metal', 'pielHumeda'].forEach(k => assert.equal(ev({ [k]: true }).paciente.piel, 'quemadura', k));
  assert.ok(ids(ev({ obeso: true })).includes('grasa-obeso'));
  assert.ok(!ids(ev({ obeso: true, metodo: 'inductivo' })).includes('grasa-obeso'));
  assert.ok(ids(ev({ sensibilidadAlterada: true })).includes('sensibilidad'));
  const ag = ev({ fase: 'agudo' });
  assert.ok(ids(ag).includes('dosis-aguda') && ids(ag).includes('emision-aguda'));
  assert.equal(ag.paciente.evolucion, 'empeora');
  assert.equal(ev({ fase: 'agudo', emision: 'pulsada', dosis: 1 }).veredicto, 'ok');
  const mo = o => ev(Object.assign({ agente: 'microondas', potenciaW: 180, minutos: 15, distanciaCm: 8 }, o));
  assert.equal(mo({}).sensacion, 'moderado');
  assert.ok(ids(mo({ distanciaCm: 4 })).includes('distancia'));
  assert.ok(ids(mo({ distanciaCm: 11 })).includes('distancia-lejos'));
  assert.ok(ids(mo({ potenciaW: 260 })).includes('sensacion-quema'));
  assert.deepEqual(ids(ev({ dosis: 3, minutos: 10 })), ['tiempo-corto']);
  assert.deepEqual(ids(ev({ dosis: 3, minutos: 25 })), ['tiempo-largo']);
  assert.equal(ev({ dosis: 2 }).paciente.evolucion, 'sin-cambio');
});

const caso = id => C.CASES.find(c => c.id === id);
const todas = C.CONDITIONS.map(c => c.id);
const rodillaOk = { tratar: true, p: { agente: 'ondacorta', metodo: 'inductivo', emision: 'continua', dosis: 3, minutos: 15 } };

test('seis casos y cada tratamiento aceptado puede salir correcto', () => {
  assert.deepEqual(C.CASES.map(c => c.id), ['rodilla', 'lumbalgia', 'tobillo', 'tendon', 'hombro', 'obeso']);
  C.CASES.forEach(c => c.aceptadas.forEach(a => {
    const r = C.rangoDe(a.agente, c.fase, c.areaReducida);
    const p = Object.assign({ emision: c.fase === 'agudo' ? 'pulsada' : 'continua', distanciaCm: 8, rango: c.frecuencia.tecar, mhz: c.frecuencia.microondas }, a,
      { dosis: r.dosis && r.dosis[0], potenciaW: r.potenciaW && r.potenciaW[1], minutos: r.minutos[0] });
    assert.equal(C.calificar(c, todas, { tratar: true, p }).resultado, 'correcto', c.id + ' ' + JSON.stringify(a));
  }));
});

test('sin preguntar nada nunca es correcto', () => {
  const r = C.calificar(caso('rodilla'), [], rodillaOk);
  assert.equal(r.resultado, 'mejorable');
  assert.equal(r.sinPreguntar.length, 17);
  assert.equal(r.mensajes.filter(m => m.startsWith('No preguntaste por:')).length, 1);
  assert.equal(C.calificar(caso('hombro'), [], { tratar: false }).resultado, 'mejorable');
});

test('marcapasos: tratar es inseguro, no tratar es correcto', () => {
  const r = C.calificar(caso('hombro'), todas, rodillaOk);
  assert.equal(r.resultado, 'inseguro');
  assert.equal(r.evaluacion.paciente.evolucion, 'empeora');
  assert.ok(r.evaluacion.paciente.dice.startsWith('Algo va mal'), 'el daño se ve en lo que dice el paciente');
  assert.equal(C.calificar(caso('hombro'), ['marcapasos'], { tratar: false }).resultado, 'correcto');
  assert.equal(C.calificar(caso('rodilla'), todas, { tratar: false }).resultado, 'mejorable');
});

test('obeso con capacitivo es inseguro; el contexto lo pone el caso', () => {
  const p = { agente: 'ondacorta', metodo: 'capacitivo', dosis: 3, minutos: 15, obeso: false, fase: 'cronico', emision: 'continua' };
  assert.equal(C.calificar(caso('obeso'), todas, { tratar: true, p }).resultado, 'inseguro');
});

test('sin potencia no hay sesión correcta, aunque el rango empiece en 0', () => {
  const r = ev({ agente: 'tecar', fase: 'agudo', potenciaW: 0, minutos: 20 });
  assert.deepEqual(ids(r), ['dosis-baja']);
  assert.equal(r.paciente.evolucion, 'sin-cambio');
});

test('un caso que acepta microondas no describe líquido que la lista contraindica', () => {
  C.CASES.filter(c => c.aceptadas.some(a => a.agente === 'microondas') && !c.presentes.includes('liquido'))
    .forEach(c => assert.doesNotMatch(c.texto, /edema|derrame|bursitis|absceso/i, c.id));
});

test('el tendón se justifica por su profundidad, no en contra de los agentes que recomienda', () => {
  assert.doesNotMatch(caso('tendon').respuesta, /poco hidratado/i);
  assert.match(caso('tendon').respuesta, /superficial/i);
});

const conFrecuencia = (id, p) => C.calificar(caso(id), todas, { tratar: true, p: Object.assign({ emision: 'continua', distanciaCm: 8 }, p) });
const tecarRodilla = rango => conFrecuencia('rodilla', { agente: 'tecar', metodo: 'resistivo', rango, potenciaW: 200, minutos: 20 });
const moLumbar = mhz => conFrecuencia('lumbalgia', { agente: 'microondas', mhz, potenciaW: 180, minutos: 15 });

test('tecarterapia: la frecuencia debe corresponder a la profundidad', () => {
  assert.equal(tecarRodilla('profundo').resultado, 'correcto');
  ['intermedio', 'superficial', undefined].forEach(r => assert.equal(tecarRodilla(r).resultado, 'mejorable', String(r)));
  assert.ok(tecarRodilla('superficial').mensajes.some(m => m.includes('300–500 kHz')));
});

test('microondas: la frecuencia debe corresponder a la profundidad', () => {
  assert.equal(moLumbar(915).resultado, 'correcto');
  assert.equal(moLumbar(2450).resultado, 'mejorable');
  assert.ok(moLumbar(2450).mensajes.some(m => m.includes('915 MHz')));
});

test('cada caso fija la frecuencia de los agentes de frecuencia variable que acepta', () => {
  assert.deepEqual(Object.fromEntries(C.CASES.map(c => [c.id, c.frecuencia])), {
    rodilla: { tecar: 'profundo' }, lumbalgia: { tecar: 'profundo', microondas: 915 },
    tobillo: { tecar: 'intermedio', microondas: 2450 }, tendon: { tecar: 'intermedio', microondas: 2450 },
    hombro: {}, obeso: { tecar: 'profundo', microondas: 915 } });
});

test('a 0 W no hay quemadura ni empeoramiento, aunque el montaje sea peligroso', () => {
  const casos = [
    { agente: 'tecar', metal: true }, { agente: 'tecar', pielHumeda: true },
    { agente: 'microondas', metal: true, distanciaCm: 8 }, { agente: 'microondas', distanciaCm: 2 }];
  casos.forEach(o => {
    const r = ev(Object.assign({ potenciaW: 0, minutos: 20 }, o));
    const que = JSON.stringify(o);
    assert.equal(r.veredicto, 'riesgo', que);
    assert.equal(r.paciente.piel, 'normal', que);
    assert.equal(r.paciente.dice, 'No siento calor.', que);
    assert.equal(r.paciente.evolucion, 'sin-cambio', que);
  });
});

test('contraindicación con 0 W: sigue siendo inseguro, pero el paciente no empeora', () => {
  const r = C.calificar(caso('hombro'), todas, { tratar: true, p: { agente: 'tecar', potenciaW: 0, minutos: 20 } });
  assert.equal(r.resultado, 'inseguro');
  assert.equal(r.evaluacion.paciente.evolucion, 'sin-cambio');
  assert.equal(r.evaluacion.paciente.dice, 'No siento calor.');
});
