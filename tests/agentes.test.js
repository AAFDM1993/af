const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { AGENTES_GRUPOS, buscarAgente, porId, bloquesSeguridad, indicesRepetidos } = require('../js/agentes.js');
const LabCore = require('../laboratorio/js/lab-core.js');

const carga = (f, nombre) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8') + ';' + nombre);
const REF = carga('referencia.js', 'REF_AGENTS');
const MECHS = carga('mecanismos.js', 'MECHS');
/* como en la app: la ficha de alta frecuencia la agrega su archivo de conceptos */
require('../laboratorio/js/alta-frecuencia-conceptos.js').aplicarAGuia(REF);
const todos = AGENTES_GRUPOS.flatMap(g => g.agentes);

test('ids únicos y cada agente tiene ficha o laboratorio', () => {
  assert.equal(new Set(todos.map(a => a.id)).size, todos.length);
  todos.forEach(a => assert.ok(a.nombre && (a.fichas.length || a.lab), a.id));
});

test('todas las fichas de Referencia aparecen y existen', () => {
  const usadas = new Set(todos.flatMap(a => a.fichas));
  REF.forEach(r => assert.ok(usadas.has(r.id), 'falta ficha ' + r.id));
  usadas.forEach(id => assert.ok(REF.some(r => r.id === id), 'ficha inexistente ' + id));
});

test('todos los mecanismos aparecen y existen', () => {
  const usados = new Set(todos.flatMap(a => a.mecs));
  MECHS.forEach(m => assert.ok(usados.has(m.num), 'falta mecanismo ' + m.num));
  usados.forEach(n => assert.ok(MECHS.some(m => m.num === n)));
});

test('todos los módulos del laboratorio aparecen y su archivo está cargado', () => {
  const enLab = LabCore.GROUPS.flatMap(g => g.agents.map(a => a.id)).sort();
  assert.deepEqual(todos.filter(a => a.lab).map(a => a.lab).sort(), enLab);
});

test('fichas compartidas llevan nota', () => {
  const veces = {};
  todos.forEach(a => a.fichas.forEach(f => { veces[f] = (veces[f] || 0) + 1; }));
  todos.filter(a => a.fichas.some(f => veces[f] > 1)).forEach(a => assert.ok(a.nota, a.id + ' sin nota'));
});

test('buscarAgente', () => {
  assert.equal(buscarAgente('tens').lab, 'tens');
  assert.equal(buscarAgente('ondah').lab, null);
  assert.equal(buscarAgente('zzz'), null);
});

test('porId encuentra fichas aunque la lista de Referencia tenga huecos', () => {
  todos.flatMap(a => a.fichas).forEach(id => assert.equal(porId(REF, id).id, id));
  // eslint-disable-next-line no-sparse-arrays
  assert.equal(porId([{ id: 'a' }, , { id: 'b' }], 'b').id, 'b');
  assert.equal(porId(REF, 'zzz'), null);
});

test('el esquema «cómo quita el dolor» está en la sección Dolor y no en Agentes', () => {
  assert.equal(buscarAgente('analgesia'), null);
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(/marcoLab\('analgesia'/.test(app));
});

test('TENS unificado: la ficha y el laboratorio salen de la misma fuente', () => {
  const TC = require('../laboratorio/js/tens-conceptos.js');
  const TensCore = require('../laboratorio/js/tens-core.js');
  const fichas = carga('referencia.js', 'REF_AGENTS'), mechs = carga('mecanismos.js', 'MECHS');
  TC.aplicarAGuia(fichas, mechs);
  const f = porId(fichas, 'tens');
  assert.equal(TensCore.CONDITIONS, TC.CONDICIONES);
  assert.equal(f.indicaciones, TC.INDICACIONES);
  assert.equal(f.params.length, TensCore.MODES.length);
  assert.equal(f.params[0].freq, '80–120 Hz');
  assert.equal(f.params[1].freq, '1–20 Hz');
  TC.CONDICIONES.forEach(c => assert.ok(f.contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  ['marcapasos', 'neoplasia', 'tromboflebitis', 'embarazo', 'seno-carotideo'].forEach(id => assert.equal(TC.CONDICIONES.find(c => c.id === id).nivel, 'contra'));
  assert.equal(buscarAgente('tens').unificado, true);
});

test('bloquesSeguridad separa en listas sin perder ninguna condición', () => {
  const b = bloquesSeguridad('<strong>Contraindicado:</strong> marcapasos; tumor (activo; o sospechado); embarazo. <strong>Precaución:</strong> implantes.');
  assert.deepEqual(b, [
    { titulo: 'Contraindicado', items: ['Marcapasos', 'Tumor (activo; o sospechado)', 'Embarazo'], precaucion: false },
    { titulo: 'Precaución', items: ['Implantes'], precaucion: true }]);
  assert.deepEqual(bloquesSeguridad('Fiebre; infección<br><br>'), [{ titulo: 'Contraindicaciones', items: ['Fiebre', 'Infección'], precaucion: false }]);
});

test('el Resumen no repite frases, ignorando mayúsculas, tildes y puntuación', () => {
  assert.deepEqual(indicesRepetidos(['La corriente reduce el dolor agudo.', 'Otra frase distinta y bien larga', 'la corriente REDUCE el dolor agudo', 'Efectos', 'Efectos']), [2]);
});
