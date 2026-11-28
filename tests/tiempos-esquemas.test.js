const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const TE = require('../js/tiempos-esquemas.js');

const TISSUES = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'tiempos.js'), 'utf8') + ';TISSUES');

const todas = () => TISSUES.flatMap(t => t.phases.map((ph, i) => ({ t, ph, i })));

test('interfaz pública', () => {
  assert.equal(typeof TE.render, 'function');
  assert.equal(typeof TE.svg, 'function');
  assert.ok(Array.isArray(TE.ids));
});

test('todos los tejidos de TISSUES tienen esquema y viceversa', () => {
  assert.deepEqual([...TE.ids].sort(), [...TISSUES.map(t => t.id)].sort());
});

test('ninguna fase produce NaN, undefined, null ni Infinity', () => {
  todas().forEach(({ t, i }) => {
    const s = TE.svg(t.id, i, TISSUES, 'x1-');
    assert.ok(s.startsWith('<svg'), t.id + ' ' + i);
    assert.doesNotMatch(s, /NaN|undefined|Infinity|null/, t.id + ' fase ' + i);
  });
});

test('cada SVG lleva viewBox, aria-label, nombre y plazo de la fase', () => {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  todas().forEach(({ t, ph, i }) => {
    const s = TE.svg(t.id, i, TISSUES);
    assert.match(s, /viewBox="0 0 \d+ \d+"/);
    assert.match(s, /role="img"/);
    assert.match(s, /aria-label="[^"]{20,}"/);
    assert.ok(s.includes(esc(ph.name)), 'nombre ' + t.id + ' ' + i);
    assert.ok(s.includes(esc(ph.time)), 'plazo ' + t.id + ' ' + i);
    assert.ok(s.includes(esc(t.totalTime)), 'total ' + t.id);
    assert.ok(s.includes('Esquema didáctico'));
    // la línea de tiempo marca la fase elegida y rotula todas las fases
    t.phases.forEach((p2, k) => assert.ok(s.includes('data-te-fase="' + k + '"')));
  });
});

test('los rótulos salen literalmente del texto de TISSUES (fase, descripción o nota)', () => {
  todas().forEach(({ t, ph, i }) => {
    const ms = TE.marcas(t.id, i, TISSUES);
    assert.ok(ms.length >= 3, 'pocos rótulos en ' + t.id + ' ' + i);
    const fuentes = [ph.body, t.desc, t.note].map(TE._plano).join(' | ').toLowerCase();
    ms.forEach(m => {
      assert.ok(m.texto, `rótulo no encontrado en ${t.id} fase ${i}: «${m.pedido}»`);
      assert.ok(fuentes.includes(m.texto.toLowerCase()));
      assert.ok(Number.isFinite(m.x) && Number.isFinite(m.y));
      assert.ok(m.x >= 0 && m.x <= 560 && m.y >= 60 && m.y <= 400, `ancla fuera del dibujo ${t.id} ${i} ${m.pedido}`);
    });
  });
});

test('un rótulo que ya no está en los datos se descarta en vez de inventarse', () => {
  const copia = JSON.parse(JSON.stringify(TISSUES));
  copia[0].phases[0].body = 'Texto sin coincidencias.';
  copia[0].desc = ''; copia[0].note = '';
  const ms = TE.marcas(copia[0].id, 0, copia);
  assert.ok(ms.every(m => m.texto === null));
  const s = TE.svg(copia[0].id, 0, copia);
  assert.doesNotMatch(s, /NaN|undefined/);
  assert.doesNotMatch(s, /hematoma intramuscular/i);
});

test('ids de SVG únicos por instancia y referencias resueltas', () => {
  todas().forEach(({ t, i }) => {
    const a = TE.svg(t.id, i, TISSUES, 'te7-'), b = TE.svg(t.id, i, TISSUES, 'te8-');
    const ids = s => [...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    const ia = ids(a), ib = ids(b);
    assert.equal(new Set(ia).size, ia.length, 'ids repetidos en ' + t.id);
    ia.forEach(x => assert.ok(x.startsWith('te7-')));
    ia.forEach(x => assert.ok(!ib.includes(x)));
    [...a.matchAll(/url\(#([^)]+)\)/g)].forEach(m => assert.ok(ia.includes(m[1]), 'url sin destino ' + m[1]));
  });
});

test('paleta: sin naranja', () => {
  todas().forEach(({ t, i }) => {
    const s = TE.svg(t.id, i, TISSUES).toLowerCase();
    assert.doesNotMatch(s, /orange|#ff8|#f97316|#fb923c|#ffa500|#e67e22|#f39c12/);
  });
});

test('fase fuera de rango se acota y tejido desconocido no rompe', () => {
  assert.equal(TE.svg('musculo', 99, TISSUES), TE.svg('musculo', 2, TISSUES));
  assert.equal(TE.svg('musculo', -3, TISSUES), TE.svg('musculo', 0, TISSUES));
  assert.equal(TE.svg('zzz', 0, TISSUES), '');
  assert.deepEqual(TE.marcas('zzz', 0, TISSUES), []);
});

test('cada fase se dibuja distinta', () => {
  TISSUES.forEach(t => {
    const dib = t.phases.map((p, i) => (TE.svg(t.id, i, TISSUES).match(/<g class="te-dib">[\s\S]*?<\/g><g class="te-rot">/) || [''])[0]);
    assert.equal(new Set(dib).size, t.phases.length, t.id);
  });
});

function relojFalso() {
  const activos = new Map(); let sig = 1, creados = 0;
  return {
    setInterval(fn, ms) { creados++; const h = sig++; activos.set(h, fn); return h; },
    clearInterval(h) { activos.delete(h); },
    tick() { [...activos.values()].forEach(fn => fn()); },
    get activos() { return activos.size; },
    get creados() { return creados; }
  };
}

test('reproductor: un solo temporizador, avanza y se cancela al destruir', () => {
  const r = relojFalso(), vistas = [];
  const rep = TE.reproductor({ n: 3, alCambiar: i => vistas.push(i), setInterval: r.setInterval, clearInterval: r.clearInterval });
  assert.equal(r.activos, 1);
  rep.play(); rep.play(); rep.setVisible(true);
  assert.equal(r.activos, 1);
  r.tick(); r.tick(); r.tick();
  assert.deepEqual(vistas.slice(-3), [1, 2, 0]);
  rep.pause(); assert.equal(r.activos, 0);
  rep.toggle(); assert.equal(r.activos, 1);
  rep.destroy(); assert.equal(r.activos, 0);
  rep.play(); assert.equal(r.activos, 0);
});

test('reproductor: con movimiento reducido arranca en pausa', () => {
  const r = relojFalso();
  const rep = TE.reproductor({ n: 3, reducido: true, setInterval: r.setInterval, clearInterval: r.clearInterval });
  assert.equal(rep.estado().jugando, false);
  assert.equal(r.activos, 0);
});

test('reproductor: oculto no consume temporizador ni pinta', () => {
  const r = relojFalso(); let pintadas = 0, oculto = false;
  const rep = TE.reproductor({ n: 3, alCambiar: () => pintadas++, oculto: () => oculto, setInterval: r.setInterval, clearInterval: r.clearInterval });
  rep.setVisible(false); assert.equal(r.activos, 0);
  rep.setVisible(true); assert.equal(r.activos, 1);
  oculto = true; r.tick(); assert.equal(pintadas, 0);
  oculto = false; r.tick(); assert.equal(pintadas, 1);
});

test('reproductor: elegir una fase pausa y salta a ella', () => {
  const r = relojFalso(); let ultima = -1;
  const rep = TE.reproductor({ n: 4, alCambiar: i => { ultima = i; }, setInterval: r.setInterval, clearInterval: r.clearInterval });
  rep.ir(2); assert.equal(ultima, 2); assert.equal(r.activos, 0);
  rep.paso(-3); assert.equal(ultima, 3);
  rep.paso(1); assert.equal(ultima, 0);
});
