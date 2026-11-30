# Alta frecuencia: módulo con simulador didáctico (diseño)

Fecha: 2026-11-30. Estado: **aprobado por el docente**, incluidas las tres decisiones propuestas del final.
Base clínica y contradicciones: `docs/unificacion/alta-frecuencia.md` (**d** = diapositiva; p = página del PDF del libro).

## Intención
No hay equipos de onda corta, microondas ni tecarterapia. El alumno debe integrar conocimientos practicando en un simulador: decide, aplica y ve el efecto en el paciente.

## Metas
- Un módulo «Alta frecuencia» en el laboratorio y en la sección Agentes, con ficha (Resumen, Parámetros, Indicaciones, Seguridad) como los demás.
- Dos modos sobre el mismo paciente simulado: **Práctica libre** y **Paciente** (casos).
- Cada decisión muestra su consecuencia y el porqué.

## No metas y antimetas
- Sin temperaturas ni cifras de efecto inventadas: calor y mejoría son cualitativos.
- Sin puntaje, historial ni cuentas.
- Sin avisos en pantalla de «falta de respaldo» (decisión previa del proyecto); eso queda en `docs/`.
- No tocar los otros agentes.
- Antimeta: que el alumno apruebe un caso moviendo controles sin haber revisado contraindicaciones.

## Enfoques
- A. Equipo virtual de práctica libre: rápido y proyectable, pero no enseña a decidir.
- B. Consulta por casos: integra más, pero sin práctica previa se vuelve adivinar.
- **C. Ambos modos sobre un mismo modelo (elegido por el docente):** más trabajo; une comprender y decidir.

## Pantallas
Pestañas del módulo: **Práctica libre**, **Paciente**, **Seguridad**.

### Práctica libre
Controles a la izquierda o arriba; corte de tejido (piel, grasa, músculo, tendón/cápsula, hueso) con el calor por capa; panel del paciente (lo que dice, aspecto de la piel). Controles de contexto: grasa normal u obeso, piel seca o húmeda, metal en la zona sí/no. Solo aparecen los controles del agente elegido.

| Agente | Controles |
|---|---|
| Onda corta | método capacitivo/inductivo; continua/pulsada; colocación transversal, longitudinal o coplanar (solo capacitivo); dosis I-IV; tiempo |
| Microondas | 915 o 2450 MHz; distancia; potencia; tiempo |
| Tecarterapia | capacitivo/resistivo; frecuencia (3 rangos); potencia; tiempo |

### Paciente
1. Se presenta el caso (edad, zona, motivo, fase). Los antecedentes están ocultos.
2. El alumno pregunta o examina tocando botones (marcapasos, embarazo, metal, sensibilidad, fiebre, etc.); cada uno revela la respuesta.
3. Decide: tratar o no tratar. Si trata, elige agente y parámetros (mismos controles).
4. Aplica: ve el corte, la respuesta del paciente y la retroalimentación por cada decisión.
5. Reintentar o siguiente paciente.

Reglas: aplicar con una contraindicación presente muestra el daño posible y marca el caso como inseguro. Si no preguntó por una condición contraindicada, se avisa «no lo preguntaste», aunque el paciente no la tenga (resumido en una sola línea). Un caso puede admitir varias respuestas correctas.

Seis casos: (1) artrosis de rodilla crónica; (2) lumbalgia crónica con contractura; (3) esguince de tobillo agudo, pasada la fase hemorrágica (onda corta pulsada dosis I, tecar baja potencia o microondas 50-75 W según d36; Cameron p219 desaconseja la diatermia térmica en lesión aguda: se anota en `docs/`); (4) tendinopatía superficial subaguda; (5) dolor de hombro con marcapasos (no tratar); (6) contractura en paciente obeso (capacitivo de onda corta es mala elección).

### Seguridad
Lista de comprobación igual que en otros módulos (`U.checker`).

## Modelo didáctico (núcleo sin DOM, con pruebas)
Calor relativo por capa, 0 a 3, antes de aplicar la dosis:

| Aplicación | Predomina | Fuente |
|---|---|---|
| OC capacitiva | piel y grasa; músculo poco | C p209, MC p392 |
| OC inductiva | músculo y tejidos con agua; grasa poco | C p208-209, MC p392 |
| Microondas | piel y músculo; 915 MHz llega más hondo que 2450 | d23, MC p379 |
| Tecar capacitivo | músculo y tejidos con agua, más superficial | d41, d45 |
| Tecar resistivo | tendón, ligamento, cápsula, hueso | d41, d45 |

- Coplanar: más superficial. Longitudinal: más músculo (MC p393).
- Dosis y potencia escalan el calor. Pulsada: menos calor que continua. Dosis I: sin sensación.
- Tiempo bajo el mínimo: «sin efecto suficiente». Sobre el máximo: «sin beneficio y mayor riesgo».
- Consecuencias: metal, piel húmeda, sensibilidad alterada con dosis alta, distancia corta en microondas, grasa con capacitivo en obeso → alerta de quemadura; dosis o potencia por encima del rango de la fase aguda → empeora dolor e inflamación.

## Parámetros correctos (mandan las diapositivas; los huecos se llenan con libros)

| | Agudo | Subagudo | Crónico |
|---|---|---|---|
| OC, dosis (Cap p284-285) | I | II-III | III-IV |
| OC, tiempo (d16) | 15-20 min | 15-20 | 15-20 |
| MO, potencia (d36) | 50-75 W | 75-120 | 120-240 |
| MO, tiempo (d36) | 7-10 min | 10-15 | 15-20 |
| Tecar, potencia (d44) | 0-60 W | 60-120 | 120-400 |
| Tecar, sensación 0-5 (d44) | 0-1 | 2-3 | 3-5 |

- OC pulsada: potencia media 60-80 W (d16) como dato de ficha. En agudo solo se acepta pulsada dosis I.
- Microondas: nivel de sensación máximo III (Cap p288).
- Tecar: 300-500 kHz profundo, 600-900 intermedio, 1000-1200 superficial (d44); tiempo 20-25 min, menos de 20 en áreas reducidas (d45).
- Inducción (d6): se enseña lo de los libros (calienta más lo que mejor conduce). Es corrección de un error, no una cifra.
- Indicaciones: las de las diapositivas, acotadas donde chocan con la seguridad: bronquitis subaguda y crónica (no aguda); sin otitis aguda; hematomas solo pasada la fase hemorrágica.

## Seguridad: una lista, la más restrictiva
**Contraindicado en todo el módulo:** marcapasos o estimulador implantado; embarazo; menstruación; tumor maligno; fiebre; tuberculosis; infección aguda; hemorragia; trombosis; isquemia o trastorno arterial grave; implante metálico en la zona; sensibilidad térmica alterada; anestesia local; ojos; testículos; cartílago de crecimiento.
**Además en onda corta:** osteoporosis.
**Además en microondas:** DIU; osteomielitis; líquido a tensión (derrame, bursitis, edema, absceso); hemofilia.
**Precauciones:** obesidad (evitar capacitivo), anticoagulantes o hemofilia, cardiopatía, DIU (onda corta y tecar), equipos electrónicos cercanos, distancia del operador y operadora embarazada.

## Construcción
- Nuevos: `laboratorio/js/alta-frecuencia-core.js`, `alta-frecuencia-conceptos.js`, `lab-alta-frecuencia.js`, `laboratorio/tests/alta-frecuencia-core.test.js`, `tests/unif-alta-frecuencia.test.js`.
- Cambios: registrar scripts en `index.html` y `laboratorio/index.html`; grupo nuevo «Alta frecuencia» en `LabCore.GROUPS` y `AGENTES_GRUPOS`; conceptos en la lista de `js/app.js`; ficha nueva (id `altaf`) agregada por `aplicarAGuia`.
- Sigue `docs/unificacion/INSTRUCCIONES.md`: scripts clásicos, sin internet, sin marcas ni nombres de personas, pruebas en verde.
- Usable a 360 px y proyectado; funciona dentro de la guía (`?embed=1`).

## A criterio del constructor
Dibujo, redacción de casos y respuestas del paciente, valores internos del modelo que respeten las tablas, y límites de los controles (más amplios que los rangos correctos).

## Decisiones propuestas que el docente debe confirmar
1. **Distancia en microondas:** las diapositivas dicen máximo (d28) y mínimo (d31) 12,5 cm. Propuesta: 5-10 cm, según los libros (Cap p288, MC p392).
2. **Contraindicaciones de tecarterapia:** no hay diapositiva ni libro. Propuesta: aplicarle la lista común.
3. **Contraindicaciones sin distinguir continua y pulsada:** se unen las dos listas, y metal y sensibilidad alterada quedan como contraindicación aunque algunos libros los dan como relativos.
