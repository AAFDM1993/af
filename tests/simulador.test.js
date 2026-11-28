const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  AGENT_CATALOG, SIM_CASES, SIM_COMORBILIDADES,
  pickRandomItem, pickRandomInt, survivingAgents, generatePatient,
  NONE_OPTION, shuffle, findHomeCase, findHomeCases, evaluateAgentChoice, evaluateSliders,
} = require('../js/simulador.js');

function fakeRng(sequence) {
  let i = 0;
  return () => sequence[i++ % sequence.length];
}

/* ===== DATOS ===== */

test('AGENT_CATALOG has 17 unique agents', () => {
  assert.equal(AGENT_CATALOG.length, 17);
  const ids = new Set(AGENT_CATALOG.map(a => a.id));
  assert.equal(ids.size, 17, 'todos los ids deben ser únicos');
  AGENT_CATALOG.forEach(a => {
    assert.ok(a.id && a.name && a.icon && a.color);
  });
});

test('SIM_CASES has 15 well-formed cases with agents keyed by agentBase', () => {
  assert.equal(SIM_CASES.length, 15);
  const catalogIds = new Set(AGENT_CATALOG.map(a => a.id));
  const ids = new Set();
  SIM_CASES.forEach(c => {
    assert.ok(c.id && !ids.has(c.id), `id duplicado o vacío: ${c.id}`);
    ids.add(c.id);
    assert.ok(c.phaseLabel && c.phasePill && c.tissueLabel);
    assert.ok(Array.isArray(c.regions) && c.regions.length >= 3);
    assert.ok(Array.isArray(c.agents) && c.agents.length >= 2, `${c.id}: debe tener al menos 2 agentes`);
    const seenBases = new Set();
    c.agents.forEach(a => {
      assert.ok(catalogIds.has(a.agentBase), `${c.id}: agentBase desconocido "${a.agentBase}"`);
      assert.ok(!seenBases.has(a.agentBase), `${c.id}: agentBase duplicado "${a.agentBase}" (sería inalcanzable en el catálogo)`);
      seenBases.add(a.agentBase);
      assert.ok(a.name && a.mech);
      assert.ok(a.sliders.length >= 1 && a.sliders.length <= 3, `${c.id}/${a.name}: debe tener 1-3 sliders`);
      a.sliders.forEach(s => {
        assert.ok(s.min <= s.validMin && s.validMin <= s.validMax && s.validMax <= s.max,
          `${c.id}/${a.name}/${s.label}: el rango de control debe contener el rango válido`);
      });
    });
  });
});

test('every catalog agent except uv is valid in at least one case', () => {
  // 'uv' (radiación ultravioleta) es deliberadamente catálogo-only: no encaja en el
  // árbol de decisión orientado a fases de lesión musculoesquelética (ver flujo.js y
  // el spec de nuevos-agentes-fisicos), igual que ocurre en el Flujograma. Actúa como
  // distractor universal en el simulador.
  AGENT_CATALOG.filter(cat => cat.id !== 'uv').forEach(cat => {
    const used = SIM_CASES.some(c => c.agents.some(a => a.agentBase === cat.id));
    assert.ok(used, `${cat.id} (${cat.name}) nunca aparece como agente válido en ningún caso`);
  });
});

test('SIM_COMORBILIDADES has exactly 6 entries referencing known agent bases', () => {
  const catalogIds = new Set(AGENT_CATALOG.map(a => a.id));
  assert.equal(SIM_COMORBILIDADES.length, 6);
  SIM_COMORBILIDADES.forEach(m => {
    assert.ok(m.id && m.label);
    assert.ok(Array.isArray(m.excludes) && m.excludes.length >= 1);
    m.excludes.forEach(base => assert.ok(catalogIds.has(base), `${m.id}: base desconocida "${base}"`));
  });
});

test('los 3 casos nuevos (ag_inestabilidad, sub_rigidez, cr_edema) existen con agentes válidos', () => {
  ['ag_inestabilidad', 'sub_rigidez', 'cr_edema'].forEach(id => {
    const c = SIM_CASES.find(x => x.id === id);
    assert.ok(c, `falta el caso ${id}`);
    assert.ok(c.agents.length >= 4, `${id}: se esperaban al menos 4 agentes`);
  });
});

/* ===== survivingAgents / generatePatient ===== */

test('survivingAgents: sin comorbilidad devuelve todos los agentes del caso', () => {
  const c = SIM_CASES[0];
  assert.deepEqual(survivingAgents(c, null), c.agents);
});

test('survivingAgents: con comorbilidad filtra solo los agentes excluidos, no todos', () => {
  const c = SIM_CASES[0]; // ag_dolor: tens, us, laser, mag, diad, termo
  const metal = SIM_COMORBILIDADES.find(m => m.id === 'metal'); // excludes inter, us
  const surviving = survivingAgents(c, metal);
  assert.equal(surviving.length, c.agents.length - 1);
  assert.ok(!surviving.some(a => a.agentBase === 'us'));
  assert.ok(surviving.some(a => a.agentBase === 'tens'));
});

test('generatePatient: rng en 0 elige el primer caso/región, edad mínima, sin comorbilidad', () => {
  const rng = fakeRng([0, 0, 0, 0.99]);
  const p = generatePatient(rng);
  assert.equal(p.case, SIM_CASES[0]);
  assert.equal(p.region, SIM_CASES[0].regions[0]);
  assert.equal(p.age, 18);
  assert.equal(p.comorbidity, null);
  assert.equal(p.blocked, false);
});

test('generatePatient: blocked es true solo cuando la comorbilidad excluye TODOS los agentes del caso', () => {
  // ag_espasmo (índice 2): tens, us, mag, laser — los 4 están en excludes de "neoplasia"
  const caseIndex = SIM_CASES.findIndex(c => c.id === 'ag_espasmo');
  const comorbIndex = SIM_COMORBILIDADES.findIndex(m => m.id === 'neoplasia');
  const caseRoll = (caseIndex + 0.5) / SIM_CASES.length;
  const comorbRoll = (comorbIndex + 0.5) / SIM_COMORBILIDADES.length;
  const rng = fakeRng([caseRoll, 0, 0, 0.1, comorbRoll]);
  const p = generatePatient(rng);
  assert.equal(p.case.id, 'ag_espasmo');
  assert.equal(p.comorbidity.id, 'neoplasia');
  assert.equal(p.blocked, true);
});

test('generatePatient: blocked es false cuando la comorbilidad excluye solo ALGUNOS agentes del caso', () => {
  // ag_dolor (índice 0): tens, us, laser, mag, diad — "metal" excluye solo inter/us, sobreviven 4
  const caseIndex = SIM_CASES.findIndex(c => c.id === 'ag_dolor');
  const comorbIndex = SIM_COMORBILIDADES.findIndex(m => m.id === 'metal');
  const caseRoll = (caseIndex + 0.5) / SIM_CASES.length;
  const comorbRoll = (comorbIndex + 0.5) / SIM_COMORBILIDADES.length;
  const rng = fakeRng([caseRoll, 0, 0, 0.1, comorbRoll]);
  const p = generatePatient(rng);
  assert.equal(p.case.id, 'ag_dolor');
  assert.equal(p.comorbidity.id, 'metal');
  assert.equal(p.blocked, false);
});

test('generatePatient: age siempre queda en [18,75]', () => {
  for (let i = 0; i < 50; i++) {
    const p = generatePatient(Math.random);
    assert.ok(p.age >= 18 && p.age <= 75);
  }
});

/* ===== shuffle ===== */

test('shuffle: devuelve una permutación del mismo arreglo, sin mutar el original', () => {
  const original = AGENT_CATALOG.slice();
  const copy = AGENT_CATALOG.slice();
  const shuffled = shuffle(copy, Math.random);
  assert.deepEqual(copy, original, 'no debe mutar el arreglo pasado');
  assert.equal(shuffled.length, original.length);
  assert.deepEqual([...shuffled].sort((a, b) => a.id.localeCompare(b.id)),
    [...original].sort((a, b) => a.id.localeCompare(b.id)));
});

/* ===== findHomeCase ===== */

test('findHomeCase: ubica el caso dueño de un agentBase exclusivo, o null si no existe', () => {
  const home = findHomeCase('oc'); // Ondas de choque solo aparece en tend_cr
  assert.equal(home.id, 'tend_cr');
  assert.equal(findHomeCase('agente-inexistente'), null);
});

test('findHomeCases: devuelve TODOS los casos donde un agente compartido es válido', () => {
  const homes = findHomeCases('us'); // Ultrasonido es válido en varios casos, no solo uno
  assert.ok(homes.length > 1, 'US debería ser válido en más de un caso');
  homes.forEach(h => assert.ok(h.agents.some(a => a.agentBase === 'us')));
  assert.deepEqual(findHomeCases('agente-inexistente'), []);
});

/* ===== evaluateAgentChoice ===== */

test('evaluateAgentChoice: elegir un agente válido y no bloqueado es correcto y avanza', () => {
  const patient = { case: SIM_CASES[0], comorbidity: null, blocked: false }; // ag_dolor
  const r = evaluateAgentChoice(patient, 'tens');
  assert.equal(r.correct, true);
  assert.equal(r.advance, true);
  assert.equal(r.agent.agentBase, 'tens');
  assert.equal(r.explanation, SIM_CASES[0].agents.find(a => a.agentBase === 'tens').mech);
});

test('evaluateAgentChoice: agente válido para el caso pero excluido por la comorbilidad del paciente', () => {
  const metal = SIM_COMORBILIDADES.find(m => m.id === 'metal');
  const patient = { case: SIM_CASES[0], comorbidity: metal, blocked: false }; // ag_dolor, us excluido por metal
  const r = evaluateAgentChoice(patient, 'us');
  assert.equal(r.correct, false);
  assert.equal(r.advance, false);
  assert.ok(r.explanation.includes('US pulsado 1:4'));
  assert.ok(r.explanation.includes(metal.label));
});

test('evaluateAgentChoice: agente no válido pero exclusivo de otro caso cita ese caso específico', () => {
  const patient = { case: SIM_CASES[0], comorbidity: null, blocked: false }; // ag_dolor
  const r = evaluateAgentChoice(patient, 'oc'); // solo válido en tend_cr
  assert.equal(r.correct, false);
  assert.ok(r.explanation.includes(SIM_CASES[11].phaseLabel));
});

test('evaluateAgentChoice: agente no válido aquí pero compartido por varios casos no afirma exclusividad falsa', () => {
  const ag_edema = SIM_CASES.find(c => c.id === 'ag_edema'); // no incluye 'us'
  const patient = { case: ag_edema, comorbidity: null, blocked: false };
  const r = evaluateAgentChoice(patient, 'us');
  assert.equal(r.correct, false);
  assert.ok(!r.explanation.includes('el agente de referencia para'),
    'no debe presentar un único caso como si fuera exclusivo cuando el agente es válido en varios');
  assert.ok(r.explanation.includes('Ultrasonido terapéutico'));
});

test('evaluateAgentChoice: "Ninguno" es correcto cuando el caso está bloqueado', () => {
  const neoplasia = SIM_COMORBILIDADES.find(m => m.id === 'neoplasia');
  const patient = { case: SIM_CASES[2], comorbidity: neoplasia, blocked: true }; // ag_espasmo
  const r = evaluateAgentChoice(patient, NONE_OPTION);
  assert.equal(r.correct, true);
  assert.equal(r.advance, false);
  assert.ok(r.explanation.includes(neoplasia.label));
});

test('evaluateAgentChoice: "Ninguno" es incorrecto cuando no hay bloqueo', () => {
  const patient = { case: SIM_CASES[0], comorbidity: null, blocked: false };
  const r = evaluateAgentChoice(patient, NONE_OPTION);
  assert.equal(r.correct, false);
  assert.equal(r.advance, false);
});

/* ===== evaluateSliders ===== */

test('evaluateSliders: todos los valores dentro de rango -> allOk true', () => {
  const agent = SIM_CASES[0].agents[0]; // TENS convencional
  const midValues = agent.sliders.map(s => (s.validMin + s.validMax) / 2);
  const r = evaluateSliders(agent, midValues);
  assert.equal(r.allOk, true);
  r.results.forEach(res => assert.equal(res.ok, true));
});

test('evaluateSliders: un valor fuera de rango marca solo ese parámetro como incorrecto', () => {
  const agent = SIM_CASES[0].agents[0];
  const values = agent.sliders.map(s => s.validMin);
  values[0] = agent.sliders[0].validMin - 10;
  const r = evaluateSliders(agent, values);
  assert.equal(r.allOk, false);
  assert.equal(r.results[0].ok, false);
  assert.equal(r.results[1].ok, true);
});

test('evaluateSliders: los límites validMin/validMax cuentan como correctos', () => {
  const agent = SIM_CASES[0].agents[0];
  const values = agent.sliders.map(s => s.validMax);
  const r = evaluateSliders(agent, values);
  assert.equal(r.allOk, true);
});

/* ===== SEGURIDAD: exclusiones según las contraindicaciones de la Referencia ===== */
const EXCLUSIONES_REFERENCIA = {
  marcapasos: ['galv', 'diad', 'hvpc', 'trabert', 'tc'],
  embarazo: ['galv', 'diad', 'hvpc', 'trabert', 'tc'],
  trombosis: ['galv', 'diad', 'hvpc', 'trabert', 'tc'],
  neoplasia: ['galv', 'diad', 'hvpc', 'trabert', 'tc'],
  metal: ['galv', 'tc'],
  piel: ['galv', 'diad', 'trabert', 'tc'],
};

test('las comorbilidades excluyen los agentes que la Referencia contraindica', () => {
  Object.entries(EXCLUSIONES_REFERENCIA).forEach(([id, agentes]) => {
    const com = SIM_COMORBILIDADES.find(c => c.id === id);
    agentes.forEach(a => assert.ok(com.excludes.includes(a), `${id} debe excluir ${a}`));
  });
});

test('con marcapasos ningún caso conserva un agente de corriente contraindicado', () => {
  const com = SIM_COMORBILIDADES.find(c => c.id === 'marcapasos');
  SIM_CASES.forEach(c => survivingAgents(c, com).forEach(a =>
    assert.ok(!['galv', 'diad', 'hvpc', 'trabert', 'tc', 'tens', 'inter', 'us', 'mag', 'rusa', 'ondah'].includes(a.agentBase), `${c.id}: ${a.agentBase}`)));
});
