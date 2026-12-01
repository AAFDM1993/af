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
