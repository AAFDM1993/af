const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const U = require('../laboratorio/js/us-core.js');

test('sessionDose: zonas de 2 ERA, mínimo una, energía coherente', () => {
  const r = U.sessionDose({ areaCm2: 20, eraCm2: 5, wcm2: 0.5, duty: 0.2, minPerZone: 5 });
  assert.equal(r.zones, 2);
  assert.equal(r.minutes, 10);
  assert.ok(Math.abs(r.sata - 0.1) < 1e-9);
  assert.ok(Math.abs(r.joules - 300) < 1e-9);
  assert.ok(Math.abs(r.jcm2 - 15) < 1e-9);
  assert.equal(U.sessionDose({ areaCm2: 2, eraCm2: 5, wcm2: 1, duty: 1, minPerZone: 5 }).minutes, 5);
  assert.equal(U.sessionDose({ areaCm2: 0, eraCm2: 5, wcm2: 1, duty: 1, minPerZone: 5 }), null);
  assert.equal(U.sessionDose({ areaCm2: 20, eraCm2: NaN, wcm2: 1, duty: 1, minPerZone: 5 }), null);
});

test('la calculadora de la guía usa los rangos del laboratorio y no los antiguos', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(/USCore/.test(app));
  ['8–20 J/cm²', '30–60 J/cm²', '60–120 J/cm²', 'Tendinopatía</span>'].forEach(t => assert.ok(!app.includes(t), t));
});

test('no quedan avisos de falta de respaldo en los textos visibles', () => {
  const dir = path.join(__dirname, '..', 'laboratorio', 'js');
  const mal = /sin respaldo|no (la )?da estas|la clase no (da|define|indica|asigna|lo especifica)|criterio del módulo\b.*['<]|no se verific|no se comprob|Revisión pendiente|decisión docente pendiente|evidencia limitada/i;
  const hits = [];
  fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((l, i) => {
    if (!/^\s*(\/\*|\*|\/\/)/.test(l) && mal.test(l.replace(/\/\*.*?\*\//g, ''))) hits.push(f + ':' + (i + 1));
  }));
  assert.deepEqual(hits, []);
});
