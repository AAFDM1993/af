const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/alta-frecuencia-core.js');
const E = require('../js/lab-alta-frecuencia-esquemas.js');

/* Pinta una sesión tal como lo hace la pantalla: evalúa con el núcleo y dibuja. */
function pinta(p, pre) { const ev = C.evaluar(p); return { ev, s: E.svg(p, ev, pre || 'afT') }; }
const base = { fase: 'cronico', minutos: 15 };
const oc = (o) => Object.assign({}, base, { agente: 'ondacorta', metodo: 'capacitivo', emision: 'continua', colocacion: 'transversal', dosis: 3 }, o);
const mo = (o) => Object.assign({}, base, { agente: 'microondas', mhz: 2450, distanciaCm: 8, potenciaW: 150 }, o);
const te = (o) => Object.assign({}, base, { agente: 'tecar', metodo: 'capacitivo', rango: 'intermedio', potenciaW: 200 }, o);
const piezas = (s, nombre) => (s.match(new RegExp('data-pieza="' + nombre + '"', 'g')) || []).length;
const attr = (s, nombre, a) => { const m = s.match(new RegExp('data-pieza="' + nombre + '"[^>]*?data-' + a + '="([^"]*)"')); return m && m[1]; };

/* Todas las combinaciones de controles que ofrece la pantalla (más bordes). */
function todas() {
  const out = [], ctx = [{}, { obeso: true }, { pielHumeda: true }, { metal: true }, { obeso: true, pielHumeda: true, metal: true }];
  ['agudo', 'cronico'].forEach(fase => ctx.forEach(c => {
    ['capacitivo', 'inductivo'].forEach(metodo => ['continua', 'pulsada'].forEach(emision => ['transversal', 'longitudinal', 'coplanar'].forEach(colocacion =>
      [1, 2, 3, 4].forEach(dosis => out.push(Object.assign({ fase, minutos: 15, agente: 'ondacorta', metodo, emision, colocacion, dosis }, c))))));
    [915, 2450].forEach(mhz => [0, 1, 4, 5, 8, 10, 11, 20].forEach(distanciaCm => [0, 5, 100, 240, 300].forEach(potenciaW =>
      out.push(Object.assign({ fase, minutos: 15, agente: 'microondas', mhz, distanciaCm, potenciaW }, c)))));
    ['capacitivo', 'resistivo'].forEach(metodo => ['profundo', 'intermedio', 'superficial'].forEach(rango => [0, 5, 80, 300, 450].forEach(potenciaW =>
      out.push(Object.assign({ fase, minutos: 15, agente: 'tecar', metodo, rango, potenciaW }, c)))));
  }));
  return out;
}

test('ninguna combinación produce NaN, undefined ni ids repetidos', () => {
  const lista = todas();
  assert.ok(lista.length > 1000);
  lista.forEach(p => {
    const { s } = pinta(p);
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), JSON.stringify(p));
    assert.ok(s.startsWith('<svg') && s.endsWith('</svg>'));
    const ids = (s.match(/ id="([^"]+)"/g) || []);
    assert.equal(new Set(ids).size, ids.length, 'ids repetidos ' + JSON.stringify(p));
    assert.ok(ids.every(i => i.startsWith(' id="afT-')), 'ids sin prefijo');
    (s.match(/url\(#([^)]+)\)/g) || []).forEach(u => assert.ok(s.includes(' id="' + u.slice(5, -1) + '"'), 'referencia rota ' + u));
  });
});

test('dos dibujos en el mismo Shadow DOM no comparten ids', () => {
  const a = pinta(te(), 'afL').s, b = pinta(te(), 'afP').s;
  const ids = x => (x.match(/ id="([^"]+)"/g) || []);
  ids(a).forEach(i => assert.ok(!ids(b).includes(i), i));
});

test('la palabra de cada capa coincide con el calor del núcleo y se lee en el aria-label', () => {
  assert.deepEqual([0, 0.4, 1, 1.9, 2, 3].map(E.palabra), ['nada', 'poco', 'medio', 'medio', 'mucho', 'mucho']);
  const nombres = { piel: 'Piel', grasa: 'Grasa', musculo: 'Músculo', tendon: 'Tendón y cápsula', hueso: 'Hueso' };
  todas().filter((_, i) => i % 7 === 0).forEach(p => {
    const { ev, s } = pinta(p);
    C.CAPAS.forEach(c => {
      const w = E.palabra(ev.calor[c]);
      assert.ok(s.includes('>' + nombres[c] + ': ' + w + '<'), c + ' ' + JSON.stringify(p));
      assert.ok(new RegExp('aria-label="[^"]*' + nombres[c] + ' ' + w).test(s), 'aria ' + c);
    });
  });
});

test('cada configuración tiene su propio aplicador', () => {
  const tr = pinta(oc()).s, lo = pinta(oc({ colocacion: 'longitudinal' })).s, co = pinta(oc({ colocacion: 'coplanar' })).s;
  const ind = pinta(oc({ metodo: 'inductivo' })).s, m = pinta(mo()).s, t = pinta(te()).s;
  const lados = s => (s.match(/data-pieza="placa" data-lado="([a-z]+)"/g) || []).map(x => x.split('"')[3]).sort().join(',');
  assert.equal(lados(tr), 'abajo,arriba');
  assert.equal(lados(lo), 'derecha,izquierda');
  assert.equal(lados(co), 'arriba,arriba');
  [tr, lo, co].forEach(s => { assert.equal(piezas(s, 'campo-e'), 1); assert.ok(piezas(s, 'aire') >= 1); assert.equal(piezas(s, 'bobina'), 0); });
  assert.equal(attr(tr, 'campo-e', 'forma'), 'atraviesa');
  assert.equal(attr(lo, 'campo-e', 'forma'), 'a-lo-largo');
  assert.equal(attr(co, 'campo-e', 'forma'), 'superficial');
  assert.equal(piezas(ind, 'placa'), 0);
  ['bobina', 'campo-b', 'corrientes'].forEach(x => assert.equal(piezas(ind, x), 1, x));
  assert.equal(piezas(m, 'reflector'), 1); assert.equal(piezas(m, 'haz'), 1); assert.equal(piezas(m, 'cota'), 1); assert.equal(piezas(m, 'placa'), 0);
  ['pieza-mano', 'crema', 'placa-retorno', 'circuito', 'corriente'].forEach(x => assert.equal(piezas(t, x), 1, x));
  assert.equal(piezas(t, 'placa'), 0);
  const firmas = [tr, lo, co, ind, m, t].map(s => s.match(/data-config="([^"]+)"/)[1]);
  assert.equal(new Set(firmas).size, firmas.length);
});

test('continua y pulsada se distinguen', () => {
  const c = pinta(oc()).s, p = pinta(oc({ emision: 'pulsada' })).s;
  assert.ok(/data-emision="continua"/.test(c) && /data-emision="pulsada"/.test(p));
  assert.ok(!c.includes('afe-pulso') && p.includes('afe-pulso'));
  assert.ok(/Emisión continua/.test(c) && /Emisión pulsada/.test(p));
  const pi = pinta(oc({ metodo: 'inductivo', emision: 'pulsada' })).s;
  assert.ok(pi.includes('afe-pulso'));
});

test('microondas: la separación dibujada sigue a la distancia y 915 MHz llega más hondo', () => {
  const sep = d => +attr(pinta(mo({ distanciaCm: d })).s, 'cota', 'sep');
  assert.ok(sep(0) < sep(5) && sep(5) < sep(10) && sep(10) < sep(20));
  assert.ok(pinta(mo({ distanciaCm: 8 })).s.includes('>8 cm<'));
  assert.ok(pinta(mo({ distanciaCm: 20 })).s.includes('>20 cm<'));
  const hondo = mhz => +attr(pinta(mo({ mhz })).s, 'haz', 'alcance');
  assert.ok(hondo(915) > hondo(2450));
  assert.notEqual(attr(pinta(mo({ mhz: 915 })).s, 'haz', 'onda'), attr(pinta(mo({ mhz: 2450 })).s, 'haz', 'onda'));
  assert.equal(attr(pinta(mo({ distanciaCm: 3 })).s, 'cota', 'aviso'), 'cerca');
  assert.equal(attr(pinta(mo({ distanciaCm: 15 })).s, 'cota', 'aviso'), 'lejos');
  assert.equal(attr(pinta(mo({ distanciaCm: 8 })).s, 'cota', 'aviso'), 'bien');
});

test('tecarterapia: electrodo aislado o no y la profundidad cambia con la frecuencia', () => {
  const cap = pinta(te()).s, res = pinta(te({ metodo: 'resistivo' })).s;
  assert.equal(piezas(cap, 'aislante'), 1); assert.equal(piezas(res, 'aislante'), 0);
  const prof = r => +attr(pinta(te({ rango: r })).s, 'corriente', 'alcance');
  assert.ok(prof('superficial') < prof('intermedio') && prof('intermedio') < prof('profundo'));
  assert.ok(/300–500 kHz/.test(pinta(te({ rango: 'profundo' })).s));
});

test('la intensidad se nota y a potencia 0 no se emite', () => {
  const fuerza = s => +s.match(/data-intensidad="([\d.]+)"/)[1];
  assert.ok(fuerza(pinta(mo({ potenciaW: 50 })).s) < fuerza(pinta(mo({ potenciaW: 200 })).s));
  assert.ok(fuerza(pinta(te({ potenciaW: 50 })).s) < fuerza(pinta(te({ potenciaW: 300 })).s));
  assert.ok(fuerza(pinta(oc({ dosis: 1 })).s) < fuerza(pinta(oc({ dosis: 4 })).s));
  [mo({ potenciaW: 0 }), te({ potenciaW: 0 }), te({ metodo: 'resistivo', potenciaW: 0 })].forEach(p => {
    const s = pinta(p).s;
    ['haz', 'corriente', 'campo-e', 'campo-b', 'corrientes', 'concentracion'].forEach(x => assert.equal(piezas(s, x), 0, x));
    assert.ok(/Sin emisión/.test(s));
  });
  assert.equal(piezas(pinta(te({ potenciaW: 0 })).s, 'pieza-mano'), 1);
});

test('contextos y consecuencias aparecen donde ocurren', () => {
  const alto = s => +attr(s, 'capa-grasa', 'alto');
  assert.ok(alto(pinta(oc({ obeso: true })).s) > alto(pinta(oc()).s));
  assert.equal(piezas(pinta(mo()).s, 'gotas'), 0);
  assert.equal(piezas(pinta(mo({ pielHumeda: true })).s, 'gotas'), 1);
  const met = pinta(te({ metal: true })).s;
  assert.equal(piezas(met, 'metal'), 1); assert.equal(piezas(met, 'concentracion'), 1);
  assert.equal(piezas(pinta(te()).s, 'metal'), 0);
  /* quemadura solo cuando el núcleo la da, y en el sitio de la causa */
  todas().filter((_, i) => i % 5 === 0).forEach(p => {
    const { ev, s } = pinta(p);
    assert.equal(piezas(s, 'quemadura') > 0, ev.paciente.piel === 'quemadura', JSON.stringify(p));
    assert.equal(piezas(s, 'eritema') > 0, ev.paciente.piel === 'eritema leve', JSON.stringify(p));
  });
  assert.equal(attr(pinta(te({ metal: true })).s, 'quemadura', 'donde'), 'metal');
  assert.equal(attr(pinta(oc({ obeso: true })).s, 'quemadura', 'donde'), 'grasa');
  assert.equal(attr(pinta(mo({ pielHumeda: true })).s, 'quemadura', 'donde'), 'piel');
  assert.ok(/QUEMADURA/.test(pinta(mo({ distanciaCm: 2 })).s));
});

test('aria-label descriptivo y nota del modelo', () => {
  todas().filter((_, i) => i % 11 === 0).forEach(p => {
    const s = pinta(p).s, a = s.match(/aria-label="([^"]+)"/)[1];
    assert.ok(a.length > 80 && /Calor por capa/.test(a), a);
    assert.ok(/role="img"/.test(s));
    assert.ok(s.includes('Modelo didáctico: muestra tendencias, no temperaturas'));
  });
  assert.ok(/Quemadura/i.test(pinta(mo({ pielHumeda: true })).s.match(/aria-label="([^"]+)"/)[1]));
});

test('el estilo respeta la reducción de movimiento', () => {
  assert.ok(/prefers-reduced-motion:\s*reduce/.test(E.CSS));
  assert.ok(/animation:\s*none/.test(E.CSS));
});
