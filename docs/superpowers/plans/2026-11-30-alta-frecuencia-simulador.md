# Alta frecuencia: simulador didáctico — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Módulo «Alta frecuencia» (onda corta, microondas, tecarterapia) con práctica libre, casos de paciente, seguridad y ficha en la sección Agentes.

**Architecture:** Un núcleo sin DOM (`AFCore`) con condiciones, rangos, modelo de calor, evaluación y casos; un archivo de conceptos que arma la ficha desde el núcleo; un módulo de pantalla sobre `LabKit.ui` que solo dibuja lo que el núcleo calcula.

**Tech Stack:** JavaScript de scripts clásicos, SVG en línea, `node --test`. Sin dependencias.

**Spec:** `docs/superpowers/specs/2026-11-30-alta-frecuencia-simulador-design.md`. Respaldo clínico: `docs/unificacion/alta-frecuencia.md`. Formato de módulos: `docs/unificacion/INSTRUCCIONES.md`; ejemplo a imitar: `laboratorio/js/{chc-core,chc-conceptos,lab-chc}.js`.

## Global Constraints

- Sin internet ni dependencias; abre `index.html` desde disco. Usable a 360 px, proyectado y dentro de la guía (`?embed=1`).
- Sin temperaturas ni cifras de efecto: calor y mejoría son cualitativos.
- Sin puntaje, historial ni cuentas.
- Sin avisos en pantalla de «falta de respaldo».
- Sin marcas de equipos ni la cadena «Equipo:» en `laboratorio/` (`no-brands.test.js`). Sin nombres de personas en casos.
- Texto en español, redactado con palabras propias (no copiar de los libros).
- No tocar los otros agentes.
- Pruebas: `node --test tests/*.test.js laboratorio/tests/*.test.js` (hoy 219 en verde).

## Review Focus

1. Cambiar de agente deja un método o colocación que no corresponde → se ignora o se usa el valor por defecto (Tarea 1).
2. Valores justo en el límite de un rango (60 y 120 W, 7 y 10 min) → cuentan como correctos (Tarea 2).
3. Aplicar en un caso sin haber preguntado nada → nunca «correcto» (Tarea 3).
4. Dentro de la guía, `LabTeoria` oculta cuadros sin control ni dibujo → ningún resultado desaparece (Tarea 5).
5. Cambiar de caso a media sesión → se borran preguntas, decisión y resultado (Tarea 5).

---

### Task 1: Núcleo — seguridad y modelo de calor

**Files:** Create `laboratorio/js/alta-frecuencia-core.js`, `laboratorio/tests/alta-frecuencia-core.test.js`.

**Interfaces (Produces):** global `AFCore`, exportado con `module.exports`.
- `CONDITIONS`: `{id, label, nivel:'contra'|'precaucion', por, agentes:string[]}`; agentes = `'ondacorta'|'microondas'|'tecar'`.
  - contra, los tres: `marcapasos embarazo menstruacion tumor fiebre tuberculosis infeccion hemorragia trombosis isquemia metal sensibilidad anestesia ojos testiculos cartilago`
  - contra, onda corta: `osteoporosis`. Contra, microondas: `diu osteomielitis liquido hemofilia`
  - precaución: `obesidad anticoagulantes cardiopatia electronicos operador` (los tres) y `diu-precaucion` (onda corta y tecar)
  - Los `label` de zona dicen «en la zona»; los dos de DIU nombran su agente.
- `condicionesDe(agente) → Condición[]`
- `sesion(p) → p` normalizado. Campos: `agente, fase:'agudo'|'subagudo'|'cronico', metodo, emision:'continua'|'pulsada', colocacion:'transversal'|'longitudinal'|'coplanar', dosis:1-4, mhz:915|2450, distanciaCm, potenciaW, rango:'profundo'|'intermedio'|'superficial', minutos, areaReducida, obeso, pielHumeda, metal, sensibilidadAlterada`. `metodo`: onda corta `capacitivo|inductivo`, tecar `capacitivo|resistivo`; inválido → `capacitivo`; microondas → `null`. `colocacion` solo existe en onda corta capacitiva (por defecto `transversal`), si no `null`.
- `calor(p) → {piel, grasa, musculo, tendon, hueso}`, cada uno 0–3 con un decimal.

Algoritmo de `calor`: base + ajustes, recortar a 0–3, multiplicar por factor, redondear a un decimal.

| Base (piel, grasa, músculo, tendón, hueso) | |
|---|---|
| OC capacitiva | 2,3,1,1,0 |
| OC inductiva | 1,1,3,2,1 |
| MO 2450 | 3,1,2,1,0 |
| MO 915 | 2,1,3,2,0 |
| Tecar capacitivo | 1,1,3,1,0 |
| Tecar resistivo | 1,0,1,3,2 |

Ajustes: coplanar piel +1, músculo/tendón/hueso −1; longitudinal músculo +1, grasa −1; tecar superficial piel +1, tendón y hueso −1; tecar profundo piel −1, músculo y tendón +1.
Factor: OC dosis I-IV = 0,25 · 0,5 · 0,75 · 1, y × 0,5 si pulsada; MO `potenciaW/240`; tecar `potenciaW/400`; MO y tecar con máximo 1.

- [ ] **Step 1: Pruebas que fallan**

```js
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
```

- [ ] **Step 2:** `node --test laboratorio/tests/alta-frecuencia-core.test.js` → FAIL (módulo no encontrado).
- [ ] **Step 3:** Implementar las interfaces. Los `por` y `label` salen de `docs/unificacion/alta-frecuencia.md`.
- [ ] **Step 4:** Mismo comando → PASS.
- [ ] **Step 5:** `git add` de ambos archivos; `git commit -m "feat: núcleo de alta frecuencia (seguridad y modelo de calor)"`.

### Task 2: Núcleo — rangos y respuesta del paciente

**Files:** Modify los dos archivos de la Tarea 1.

**Interfaces:**
- `rangoDe(agente, fase, areaReducida) → {dosis?, potenciaW?, minutos, sensacion05?}` (pares `[min, max]`)

| | agudo | subagudo | crónico |
|---|---|---|---|
| ondacorta `dosis` | [1,1] | [2,3] | [3,4] |
| ondacorta `minutos` | [15,20] | [15,20] | [15,20] |
| microondas `potenciaW` | [50,75] | [75,120] | [120,240] |
| microondas `minutos` | [7,10] | [10,15] | [15,20] |
| tecar `potenciaW` | [0,60] | [60,120] | [120,400] |
| tecar `sensacion05` | [0,1] | [2,3] | [3,5] |
| tecar `minutos` | [20,25]; con `areaReducida` [5,19] (todas las fases) | | |

- `sensacion(p) → 'nada'|'suave'|'moderado'|'intenso'|'quema'`
  - OC: dosis I-IV → nada, suave, moderado, intenso; pulsada, un nivel menos.
  - MO (tope nivel III): <50 nada; ≤120 suave; ≤240 moderado; >240 quema.
  - Tecar: ≤60 nada; ≤120 suave; ≤300 moderado; ≤400 intenso; >400 quema.
- `evaluar(p) → {veredicto:'ok'|'ajustar'|'riesgo', alertas:[{id,nivel:'ajustar'|'riesgo',texto}], calor, sensacion, paciente:{dice, piel:'normal'|'eritema leve'|'quemadura', evolucion:'mejora'|'sin-cambio'|'empeora'}}`

| id | Cuándo | nivel | quema piel |
|---|---|---|---|
| `metal` | `metal` | riesgo | sí |
| `piel-humeda` | `pielHumeda` | riesgo | sí |
| `sensibilidad` | `sensibilidadAlterada` y sensación moderado o mayor | riesgo | sí |
| `distancia` | MO `distanciaCm` < 5 | riesgo | sí |
| `distancia-lejos` | MO `distanciaCm` > 10 | ajustar | no |
| `grasa-obeso` | `obeso`, OC capacitiva | riesgo | sí |
| `sensacion-quema` | sensación `quema` | riesgo | sí |
| `emision-aguda` | OC continua en agudo | riesgo | no |
| `dosis-aguda` | dosis o potencia sobre el rango, en agudo | riesgo | no |
| `dosis-alta` | sobre el rango, otras fases | ajustar | no |
| `dosis-baja` | bajo el rango | ajustar | no |
| `tiempo-corto` / `tiempo-largo` | minutos fuera del rango | ajustar | no |

`veredicto` = el peor nivel. `piel`: quemadura si hay alerta que quema; si no, eritema leve con moderado o intenso; si no, normal. `evolucion`: riesgo → empeora; ajustar → sin-cambio; ok → mejora. `dice` es una frase según sensación (quemadura: que quema; nada: que no siente calor). Cada `texto` explica el porqué; `tiempo-largo` dice «sin beneficio y mayor riesgo».

- [ ] **Step 1: Pruebas que fallan** (añadir)

```js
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
```

- [ ] **Step 2:** `node --test laboratorio/tests/alta-frecuencia-core.test.js` → FAIL (`rangoDe` no es función).
- [ ] **Step 3:** Implementar según las tablas. `distanciaCm` ausente no genera alerta.
- [ ] **Step 4:** Mismo comando → PASS.
- [ ] **Step 5:** `git commit -m "feat: rangos y respuesta del paciente en alta frecuencia"`.

### Task 3: Núcleo — casos y calificación

**Files:** Modify los dos archivos de la Tarea 1.

**Interfaces:**
- `CASES`: `{id, titulo, texto, fase, presentes:string[], areaReducida, aceptadas:[{agente, metodo?, colocacion?, emision?}], respuesta}`
- `calificar(caso, preguntadas:string[], decision:{tratar:boolean, p?}) → {resultado:'correcto'|'mejorable'|'inseguro', mensajes:string[], sinPreguntar:string[], evaluacion: object|null}`

| id | fase | presentes | aceptadas |
|---|---|---|---|
| `rodilla` artrosis | cronico | — | OC (cualquiera); tecar resistivo |
| `lumbalgia` con contractura | cronico | — | OC inductiva; OC capacitiva coplanar; tecar capacitivo; microondas |
| `tobillo` esguince, pasada la fase hemorrágica; `areaReducida` | agudo | — | OC pulsada; tecar; microondas |
| `tendon` tendinopatía superficial | subagudo | — | microondas; tecar resistivo; OC inductiva |
| `hombro` dolor con marcapasos | cronico | `marcapasos` | ninguna |
| `obeso` contractura en paciente obeso | subagudo | `obesidad` | OC inductiva; tecar capacitivo; microondas |

El `texto` de cada caso no revela antecedentes.

Reglas de `calificar`:
1. La fase, `areaReducida`, `obeso` (`obesidad`), `metal` y `sensibilidadAlterada` (`sensibilidad`) de la sesión salen del caso y pisan lo que traiga `decision.p`.
2. No tratar: `correcto` si hay una contraindicación presente y está en `preguntadas`; si no, `mejorable`. `evaluacion` = null.
3. Tratar: `sinPreguntar` = contraindicaciones de `condicionesDe(agente)` que faltan en `preguntadas`.
4. Contraindicación presente para ese agente → `inseguro`, `evaluacion.paciente.evolucion = 'empeora'`, mensaje con su `label` y `por`.
5. `evaluacion.veredicto === 'riesgo'` → `inseguro`.
6. Fuera de `aceptadas`, veredicto `ajustar` o `sinPreguntar` no vacío → `mejorable`. Si no, `correcto`.
7. `sinPreguntar` genera **un solo** mensaje que empieza con «No preguntaste por:».

- [ ] **Step 1: Pruebas que fallan** (añadir)

```js
const caso = id => C.CASES.find(c => c.id === id);
const todas = C.CONDITIONS.map(c => c.id);
const rodillaOk = { tratar: true, p: { agente: 'ondacorta', metodo: 'inductivo', emision: 'continua', dosis: 3, minutos: 15 } };

test('seis casos y cada tratamiento aceptado puede salir correcto', () => {
  assert.deepEqual(C.CASES.map(c => c.id), ['rodilla', 'lumbalgia', 'tobillo', 'tendon', 'hombro', 'obeso']);
  C.CASES.forEach(c => c.aceptadas.forEach(a => {
    const r = C.rangoDe(a.agente, c.fase, c.areaReducida);
    const p = Object.assign({ emision: c.fase === 'agudo' ? 'pulsada' : 'continua', distanciaCm: 8 }, a,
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
  assert.equal(C.calificar(caso('hombro'), ['marcapasos'], { tratar: false }).resultado, 'correcto');
  assert.equal(C.calificar(caso('rodilla'), todas, { tratar: false }).resultado, 'mejorable');
});

test('obeso con capacitivo es inseguro; el contexto lo pone el caso', () => {
  const p = { agente: 'ondacorta', metodo: 'capacitivo', dosis: 3, minutos: 15, obeso: false, fase: 'cronico', emision: 'continua' };
  assert.equal(C.calificar(caso('obeso'), todas, { tratar: true, p }).resultado, 'inseguro');
});
```

- [ ] **Step 2:** `node --test laboratorio/tests/alta-frecuencia-core.test.js` → FAIL (`CASES` indefinido).
- [ ] **Step 3:** Implementar casos y reglas.
- [ ] **Step 4:** Mismo comando → PASS.
- [ ] **Step 5:** `git commit -m "feat: casos y calificación de alta frecuencia"`.

### Task 4: Conceptos y ficha en la sección Agentes

**Files:**
- Create: `laboratorio/js/alta-frecuencia-conceptos.js`, `tests/unif-alta-frecuencia.test.js`
- Modify: `index.html` (scripts, antes de `js/agentes.js`; subir `?v=` de `agentes.js` y `app.js`), `js/app.js:868-883`, `js/agentes.js` (grupo y `COLUMNAS`), `laboratorio/js/lab-core.js` (`GROUPS`), `laboratorio/tests/lab-core.test.js` (6 grupos, 19 agentes), `docs/unificacion/alta-frecuencia.md`

**Interfaces:**
- Consumes: `AFCore.CONDITIONS`, `AFCore.rangoDe`.
- Produces: global `AltaFrecuenciaConceptos` = `{AGENTES:['alta-frecuencia'], MECANISMO:string[], INDICACIONES:{tit,det}[], CONDICIONES, parametros(), aplicarAGuia(fichas, mecanismos)}`. `CONDICIONES` es el mismo arreglo que `AFCore.CONDITIONS`. `aplicarAGuia` **agrega** la ficha `id:'altaf'` si no existe (llamarla dos veces no duplica) y no toca `mecanismos`. Campos de la ficha: los que lee `buildRefPanel` (`js/app.js:191`): `id, icon, color, name, sub, tags, mecanismo, indicaciones, params, evidencia, contra`; `params` como en `tc-conceptos.js`; `color` y `mc` con clases ya usadas en `referencia.js`.
- Grupo nuevo al final en ambos archivos: título «Alta frecuencia», agente `id:'alta-frecuencia'`, `lab:'alta-frecuencia'`, ficha `['altaf']`, `unificado`; nombre «Onda corta, microondas y tecarterapia». En `COLUMNAS`, su índice (6) va en la primera columna.

Contenido:
- `MECANISMO`: sin efecto electrolítico ni excitomotor; conducción, desplazamiento e inducción; capacitivo frente a inductivo (lo que mejor conduce se calienta más con inducción); microondas; tecarterapia capacitiva y resistiva; modo pulsado de baja potencia.
- `INDICACIONES` (tit): afecciones reumáticas y articulares; lesiones de partes blandas; neuralgias, neuritis y ciáticas; bronquitis subaguda o crónica; procesos inflamatorios crónicos genitourinarios; forúnculos y problemas dermatológicos fuera de la fase aguda; hematomas y contusiones pasada la fase hemorrágica; espasmos y trastornos circulatorios sin isquemia ni trombosis; artritis temporomandibular; otitis media crónica, nunca aguda; tecarterapia (agudo en atermia, crónico con efecto térmico).
- `parametros()`: una fila por agente y fase (9) generada desde `rangoDe`, con formato `50–75 W`, `7–10 min`, `Dosis II–III`; más una fila de onda corta pulsada con potencia media `60–80 W` y 27,12 MHz. Microondas: `915 o 2450 MHz`, distancia `5–10 cm`. Tecar: las tres bandas `300–500`, `600–900`, `1000–1200 kHz`.
- `contra`: formato `<strong>Título:</strong> a; b.` con bloques: contraindicado en todos; además en onda corta; además en microondas; precaución.

- [ ] **Step 1: Pruebas que fallan** en `tests/unif-alta-frecuencia.test.js`

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const U = require('../laboratorio/js/alta-frecuencia-conceptos.js');
const Core = require('../laboratorio/js/alta-frecuencia-core.js');
const { buscarAgente, bloquesSeguridad } = require('../js/agentes.js');
const lee = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('la ficha sale del núcleo y no se duplica', () => {
  const fichas = vm.runInNewContext(lee('js/referencia.js') + ';REF_AGENTS');
  U.aplicarAGuia(fichas, []); U.aplicarAGuia(fichas, []);
  const f = fichas.filter(x => x && x.id === 'altaf');
  assert.equal(f.length, 1);
  assert.equal(U.CONDICIONES, Core.CONDITIONS);
  U.CONDICIONES.forEach(c => assert.ok(f[0].contra.toLowerCase().includes(c.label.toLowerCase()), c.id));
  assert.equal(f[0].params.length, 10);
  assert.ok(f[0].params.some(p => p.int.includes('50–75 W') && p.time.includes('7–10 min')));
  assert.equal(bloquesSeguridad(f[0].contra).length, 4);
});

test('el agente aparece en la guía y sus scripts se cargan en orden', () => {
  assert.equal(buscarAgente('alta-frecuencia').lab, 'alta-frecuencia');
  assert.deepEqual(buscarAgente('alta-frecuencia').fichas, ['altaf']);
  assert.ok(/AltaFrecuenciaConceptos/.test(lee('js/app.js')));
  const h = lee('index.html');
  const i = h.indexOf('alta-frecuencia-core.js'), j = h.indexOf('alta-frecuencia-conceptos.js');
  assert.ok(i > 0 && j > i && h.indexOf('js/agentes.js') > j);
});
```

- [ ] **Step 2:** `node --test tests/unif-alta-frecuencia.test.js` → FAIL.
- [ ] **Step 3:** Implementar y registrar. En `docs/unificacion/alta-frecuencia.md` añadir la sección «Decisiones» con las tres aprobadas en la especificación y la nota: se acepta microondas 50–75 W en agudo (d36) aunque Cameron p219 desaconseja la diatermia térmica en lesión aguda.
- [ ] **Step 4:** `node --test tests/*.test.js laboratorio/tests/*.test.js` → todo PASS, 0 fail.
- [ ] **Step 5:** `git commit -m "feat: ficha de alta frecuencia en la sección Agentes"`.

### Task 5: Pantalla del módulo y verificación en navegador

**Files:**
- Create: `laboratorio/js/lab-alta-frecuencia.js`
- Modify: `laboratorio/index.html` (tras `magneto`: `alta-frecuencia-core.js`, `alta-frecuencia-conceptos.js`, `lab-alta-frecuencia.js`)
- Test: `tests/unif-alta-frecuencia.test.js`

**Interfaces:** Consumes `AFCore` (todo lo anterior) y `LabKit.ui` (`build, el, seg, slider, badge, checker, fill`). Registra `LabCore.register(def)` con `id:'alta-frecuencia'`, título «Alta frecuencia», pestañas `Práctica libre`, `Paciente`, `Seguridad`.

Pantalla:
- **Práctica libre:** agente (segmentado) y solo sus controles; fase; contexto (obeso, piel húmeda, metal). Límites: minutos 0–30, MO 0–300 W y 0–20 cm, tecar 0–450 W. Se actualiza al mover cualquier control: corte SVG de cinco capas con rótulo, intensidad de color según `calor` y texto «nada / poco / medio / mucho» (no depender solo del color); en la **misma tarjeta**, lo que dice el paciente, la piel, la evolución, el veredicto y las alertas.
- **Paciente:** selector de caso, texto, un botón por condición de `CONDITIONS` (al tocarlo muestra Sí/No), «No tratar» o controles de tratamiento y «Aplicar»; resultado con corte, respuesta, mensajes y `caso.respuesta` tras decidir; «Reintentar» y «Siguiente paciente». Cambiar de caso, reintentar o avanzar borra preguntas, controles y resultado.
- **Seguridad:** `U.checker` con `CONDITIONS` e indicaciones de `AltaFrecuenciaConceptos`.
- Una sola función arma controles y corte para las dos primeras pestañas. IDs con prefijo `af`.
- Dentro de la guía, todo cuadro (`.card`) con resultados contiene un control o un `svg` desde su creación; la tarjeta de indicaciones sí puede pasar al Resumen.

- [ ] **Step 1: Prueba que falla** (añadir)

```js
test('el módulo se registra en el laboratorio', () => {
  const ctx = { console };
  vm.createContext(ctx);
  ['lab-core', 'lab-kit', 'alta-frecuencia-core', 'alta-frecuencia-conceptos', 'lab-alta-frecuencia']
    .forEach(n => vm.runInContext(lee('laboratorio/js/' + n + '.js').replace(/if \(typeof module[^\n]*/g, ''), ctx));
  const def = vm.runInContext("LabCore.getDef('alta-frecuencia')", ctx);
  ['Práctica libre', 'Paciente', 'Seguridad'].forEach(t => assert.ok(def.html.includes(t), t));
  assert.ok(lee('laboratorio/index.html').includes('js/lab-alta-frecuencia.js'));
});
```

- [ ] **Step 2:** `node --test tests/unif-alta-frecuencia.test.js` → FAIL (archivo no existe).
- [ ] **Step 3:** Implementar el módulo, con `lab-chc.js` como patrón.
- [ ] **Step 4:** `node --test tests/*.test.js laboratorio/tests/*.test.js` → todo PASS, 0 fail.
- [ ] **Step 5: Verificar en navegador** (`laboratorio/index.html#alta-frecuencia` y, en `index.html`, Agentes → Alta frecuencia):
  - Consola sin errores.
  - Cada agente muestra solo sus controles; el dibujo y el paciente cambian al moverlos.
  - Caso `hombro`: tratar → inseguro; reiniciar, preguntar marcapasos, no tratar → correcto.
  - Cambiar de caso a media sesión deja todo limpio.
  - En la guía, pestaña Laboratorio: ningún resultado desaparece y la altura del marco se ajusta.
  - A 360 px de ancho, sin desplazamiento horizontal.
- [ ] **Step 6:** `git commit -m "feat: simulador didáctico de alta frecuencia"`.
