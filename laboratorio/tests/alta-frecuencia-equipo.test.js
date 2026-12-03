const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/alta-frecuencia-core.js');
const E = require('../js/lab-alta-frecuencia-equipo.js');

const ZONAS = ['lumbar', 'rodilla', 'hombro', 'codo', 'mano'];
const APLICACIONES = ['oc-capacitiva', 'oc-inductiva', 'microondas', 'tecar-capacitiva', 'tecar-resistiva'];
const n = (s, pieza) => (s.match(new RegExp('data-pieza="' + pieza + '"', 'g')) || []).length;
const todas = () => ZONAS.flatMap(zona => APLICACIONES.flatMap(aplicacion => [true, false].map(encendido => ({ zona, aplicacion, encendido }))));

test('ofrece las cinco zonas y las cinco aplicaciones', () => {
  assert.deepEqual(E.ZONAS.map(z => z[0]), ZONAS);
  assert.deepEqual(E.APLICACIONES.map(a => a[0]), APLICACIONES);
});

test('cada combinación dibuja equipo, paciente, zona marcada y lupa, sin valores rotos', () => {
  todas().forEach(p => {
    const s = E.svg(p), que = JSON.stringify(p);
    assert.ok(s.startsWith('<svg') && s.endsWith('</svg>'), que);
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), que);
    ['equipo', 'paciente', 'zona', 'lupa'].forEach(x => assert.equal(n(s, x), 1, x + ' ' + que));
    assert.ok(s.includes('data-zona="' + p.zona + '"'), que);
    assert.equal(n(s, 'dipolo') >= 6, true, que);
    const ids = s.match(/ id="[^"]+"/g) || [];
    assert.equal(new Set(ids).size, ids.length, que);
  });
});

test('cada aplicación usa sus propios aplicadores', () => {
  const de = aplicacion => E.svg({ zona: 'rodilla', aplicacion, encendido: true });
  const cuenta = s => ['placa', 'bobina', 'reflector', 'pieza-mano', 'placa-retorno'].map(x => n(s, x));
  assert.deepEqual(cuenta(de('oc-capacitiva')), [2, 0, 0, 0, 0]);
  assert.deepEqual(cuenta(de('oc-inductiva')), [0, 1, 0, 0, 0]);
  assert.deepEqual(cuenta(de('microondas')), [0, 0, 1, 0, 0]);
  assert.deepEqual(cuenta(de('tecar-capacitiva')), [0, 0, 0, 1, 1]);
  assert.deepEqual(cuenta(de('tecar-resistiva')), [0, 0, 0, 1, 1]);
});

test('los polos que se alternan solo aparecen donde hay dos electrodos', () => {
  const polos = aplicacion => n(E.svg({ zona: 'codo', aplicacion, encendido: true }), 'polo');
  assert.equal(polos('oc-capacitiva'), 2);
  assert.equal(polos('tecar-resistiva'), 2);
  assert.equal(polos('oc-inductiva'), 0);
  assert.equal(polos('microondas'), 0);
});

test('apagado no hay animación ni emisión; encendido sí', () => {
  APLICACIONES.forEach(aplicacion => {
    const on = E.svg({ zona: 'mano', aplicacion, encendido: true }), off = E.svg({ zona: 'mano', aplicacion, encendido: false });
    assert.ok(/class="afq-/.test(on) && n(on, 'emision') === 1, aplicacion);
    assert.ok(!/class="afq-/.test(off) && n(off, 'emision') === 0 && n(off, 'polo') === 0, aplicacion);
  });
  assert.ok(E.CSS.includes('prefers-reduced-motion'));
});

test('la lumbar se ve de espalda y las demás de frente', () => {
  ZONAS.forEach(zona => {
    const s = E.svg({ zona, aplicacion: 'microondas', encendido: true });
    assert.ok(s.includes('data-vista="' + (zona === 'lumbar' ? 'espalda' : 'frente') + '"'), zona);
  });
});

test('la descripción accesible nombra zona, aplicación y estado', () => {
  const s = E.svg({ zona: 'hombro', aplicacion: 'tecar-resistiva', encendido: false });
  assert.ok(/aria-label="[^"]*Hombro[^"]*resistiv[^"]*apagado/i.test(s));
});

test('las precauciones de cada zona salen de la lista de seguridad del agente', () => {
  ZONAS.forEach(zona => APLICACIONES.forEach(aplicacion => {
    const lista = E.revisar(zona, aplicacion);
    assert.ok(lista.length >= 3, zona + aplicacion);
    const validas = C.condicionesDe(E.agenteDe(aplicacion));
    lista.forEach(c => assert.ok(validas.includes(c), zona + ' ' + aplicacion + ' ' + c.id));
  }));
  const ids = (z, a) => E.revisar(z, a).map(c => c.id);
  assert.ok(ids('lumbar', 'microondas').includes('diu'));
  assert.ok(ids('lumbar', 'oc-capacitiva').includes('diu-precaucion'));
  assert.ok(ids('hombro', 'oc-inductiva').includes('marcapasos'));
  assert.ok(ids('mano', 'tecar-capacitiva').includes('metal'));
});

test('una opción desconocida cae en rodilla con onda corta capacitiva', () => {
  const s = E.svg({ zona: 'x', aplicacion: 'y' });
  assert.ok(s.includes('data-zona="rodilla"') && n(s, 'placa') === 2);
});

/* ---------- equipos dinámicos: ondas que viajan y cabezal de tecarterapia en movimiento ---------- */
const MOV = ['circular', 'deslizante', 'quieto'];
const tec = (movimiento, o) => E.svg(Object.assign({ zona: 'rodilla', aplicacion: 'tecar-capacitiva', encendido: true, movimiento }, o));
const keyframes = (s, prefijo) => [...s.matchAll(new RegExp('@keyframes (' + prefijo + '[\\w-]+)\\{([^]*?)\\}\\}', 'g'))];

test('ofrece tres movimientos del cabezal', () => {
  assert.deepEqual(E.MOVIMIENTOS.map(m => m[0]), MOV);
});

test('con cualquier zona, aplicación y movimiento no hay valores rotos', () => {
  todas().forEach(p => MOV.forEach(movimiento => {
    const s = E.svg(Object.assign({ movimiento }, p));
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), JSON.stringify(p) + movimiento);
  }));
});

test('el cabezal de tecarterapia se mueve en circular y deslizante, y se queda quieto si se pide', () => {
  ['circular', 'deslizante'].forEach(m => {
    const s = tec(m);
    assert.equal(n(s, 'cabezal'), 1, m);
    assert.ok(s.includes('data-movimiento="' + m + '"'), m);
    assert.equal(keyframes(s, 'afq-m-').length, 1, m);
    assert.equal(keyframes(s, 'afq-l-').length, 1, m);
    assert.ok(/class="afq-mueve"/.test(s) && /class="afq-enlace"/.test(s), m);
  });
  const q = tec('quieto');
  assert.ok(q.includes('data-movimiento="quieto"') && keyframes(q, 'afq-').length === 0 && !/class="afq-(mueve|enlace)"/.test(q));
  assert.ok(tec('inventado').includes('data-movimiento="circular"'));
});

test('el cabezal recorre una trayectoria distinta en cada movimiento y vuelve al punto de partida', () => {
  const pasos = m => keyframes(tec(m), 'afq-m-')[0][2].match(/translate\(([-\d.]+)px,([-\d.]+)px\)/g);
  const c = pasos('circular'), d = pasos('deslizante');
  assert.ok(c.length >= 12 && d.length >= 12);
  assert.notDeepEqual(c, d);
  [c, d].forEach(l => assert.equal(l[0], l[l.length - 1]));
  assert.ok(c.some(x => !/translate\(([-\d.]+)px,0px\)/.test(x)), 'circular sube y baja');
});

test('la línea de corriente sigue al cabezal: gira y se estira sin romperse', () => {
  const pasos = keyframes(tec('circular'), 'afq-l-')[0][2].match(/rotate\(([-\d.]+)deg\) scale\(([\d.]+)\)/g);
  assert.ok(pasos.length >= 12);
  pasos.forEach(x => { const m = /rotate\(([-\d.]+)deg\) scale\(([\d.]+)\)/.exec(x); assert.ok(Math.abs(+m[1]) < 40 && +m[2] > 0.6 && +m[2] < 1.6, x); });
  assert.equal(pasos[0], pasos[pasos.length - 1]);
});

test('el polo del cabezal viaja con él y el del retorno queda quieto', () => {
  const s = tec('circular'), i = s.indexOf('class="afq-mueve"'), f = s.indexOf('data-pieza="placa-retorno"');
  assert.ok(i > 0);
  const antes = s.slice(i, s.indexOf('data-pieza="lupa"'));
  assert.equal((antes.match(/data-pieza="polo"/g) || []).length, 2);
  assert.ok(antes.indexOf('data-pieza="polo"') < antes.indexOf('data-pieza="polo"', antes.indexOf('data-pieza="polo"') + 1));
  assert.ok(f > 0);
});

test('las microondas emiten ondas que viajan del reflector a la zona', () => {
  APLICACIONES.forEach(aplicacion => {
    const on = E.svg({ zona: 'codo', aplicacion, encendido: true }), off = E.svg({ zona: 'codo', aplicacion, encendido: false });
    assert.equal(n(on, 'onda'), aplicacion === 'microondas' ? 4 : 0, aplicacion);
    assert.equal(n(off, 'onda'), 0, aplicacion);
  });
  const s = E.svg({ zona: 'codo', aplicacion: 'microondas', encendido: true });
  assert.equal((s.match(/class="afq-viaja"/g) || []).length, 4);
  assert.equal(new Set(s.match(/animation-delay:[-\d.]+s/g)).size, 4, 'escalonadas');
  assert.ok(/afq-viaja\{[^}]*\}/.test(E.CSS) || E.CSS.includes('@keyframes afq-viaja'));
});

test('la corriente alterna: los campos van y vienen en vez de correr en un solo sentido', () => {
  APLICACIONES.forEach(aplicacion => {
    const s = E.svg({ zona: 'rodilla', aplicacion, encendido: true });
    assert.ok(!s.includes('afq-flujo'), aplicacion);
    if (aplicacion !== 'microondas') assert.ok(s.includes('class="afq-vaiven"') || s.includes(',afq-vaiven .8s'), aplicacion);
  });
  assert.ok(E.CSS.includes('alternate'));
});

test('al encender se calienta la zona; apagada, no', () => {
  assert.ok(E.svg({ zona: 'mano', aplicacion: 'microondas', encendido: true }).includes('class="afq-calor"'));
  assert.ok(!E.svg({ zona: 'mano', aplicacion: 'microondas', encendido: false }).includes('afq-calor'));
});
