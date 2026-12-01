/* GitHub Pages guarda cada archivo 10 minutos. Sin una versión en la dirección, el navegador puede mezclar
   una página antigua con archivos nuevos y un módulo deja de montarse. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const lee = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const srcs = f => [...lee(f).matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const version = () => /const LAB_V = '(\d+)'/.exec(lee('js/agentes.js'))[1];

test('todos los scripts del laboratorio llevan la misma versión en las dos páginas', () => {
  const v = version();
  const lista = srcs('laboratorio/index.html').concat(srcs('index.html').filter(s => s.startsWith('laboratorio/')));
  assert.ok(lista.length > 60);
  lista.forEach(s => assert.ok(s.endsWith('.js?v=' + v), s));
});

test('la guía pide la página del laboratorio con esa versión', () => {
  const creados = [];
  const ctx = { window: { innerHeight: 800, addEventListener() {} },
    document: { createElement() { const e = { style: {}, setAttribute() {} }; creados.push(e); return e; }, body: { appendChild() {} } } };
  vm.createContext(ctx);
  vm.runInContext(lee('js/agentes.js').replace(/if \(typeof module[^\n]*/g, ''), ctx);
  vm.runInContext("marcoLab('tens', 'x'); enlaceAmpliar('tens'); pedirTeoria('tens', function () {});", ctx);
  const urls = creados.map(e => e.src || e.href);
  assert.equal(urls.length, 3);
  urls.forEach(u => {
    assert.ok(u.startsWith('laboratorio/index.html?'), u);
    assert.ok(u.includes('&v=' + version()) && u.endsWith('#tens'), u);
  });
});
