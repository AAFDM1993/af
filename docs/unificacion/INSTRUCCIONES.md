# Unificación por agente: instrucciones para quien implementa

Repo `D:\AF`, rama `centro-agentes`. Web sin internet, scripts clásicos, JS puro. El piloto de TENS está aprobado por el docente: **copia su formato exacto**.
Lee antes: `laboratorio/js/tens-conceptos.js`, `docs/unificacion/tens.md`, el test «TENS unificado» en `tests/agentes.test.js`, `js/referencia.js` y `js/mecanismos.js` (fichas y mecanismos de tu grupo), y los módulos `laboratorio/js/lab-*.js` y `*-core.js` de tu grupo.

## Libros
Texto ya extraído (marcas `=== PAG n ===`, n = página del PDF) en
`C:\Users\ALEJAN~1\AppData\Local\Temp\claude\f591a13e774179d0\bd7927fa-2732-40d3-894c-9f2800a58894\scratchpad\libros\L1.txt … L5.txt`
L1 Martín Cordero · L2 Capote · L3 Cameron (español) · L4 Pombo (electroestimulación) · L5 Cameron (inglés). Busca las secciones pertinentes y léelas; no inventes. Son obras con derechos: redacta con tus palabras, sin copiar párrafos, y no copies texto de los libros al repo.

## Reglas
1. **Cifras** (frecuencia, dosis, tiempo, temperatura, distancia): manda el laboratorio (clase del docente). No cambies cifras de los núcleos. La ficha pasa a mostrar las del laboratorio, derivadas del `*-core.js` cuando sea posible. Si la ficha tiene un parámetro o modo que el laboratorio no cubre, no inventes: quítalo si contradice, o consérvalo si es compatible, y anótalo.
2. Si un libro contradice una cifra de la clase, no la cambies: anótalo en el documento.
3. **Contraindicaciones y precauciones:** de los libros, una sola lista por agente. Ante discrepancia entre libros, ficha, laboratorio o clase, queda la **más restrictiva** y se señala. No elimines ninguna que ya existiera.
4. **Conceptos** (mecanismo, efectos, indicaciones, evidencia): de los libros, redactados una vez y usados por ficha y laboratorio. Cada concepto y condición con libro y página en `docs/unificacion/<id>.md`; solo cita páginas que hayas leído. Nada de cifras de evidencia que no hayas comprobado.
5. Sin marcas de equipos ni la cadena «Equipo:» en `laboratorio/` (prueba no-brands). Sin nombres de personas en textos de casos.

## Archivos
Puedes crear/editar SOLO: `laboratorio/js/<id>-conceptos.js` (uno por módulo; para fichas sin módulo usa `laboratorio/js/<ficha>-conceptos.js`), los `lab-<id>.js` y `<id>-core.js` de tu grupo, sus pruebas en `laboratorio/tests/`, `tests/unif-<id>.test.js` y `docs/unificacion/<id>.md`.
NO edites: `index.html`, `laboratorio/index.html`, `js/*.js`, `electro-core.js`, `lab-kit.js`, `tens-*`, `tests/agentes.test.js`. Otros agentes trabajan a la vez en otros módulos: si una prueba ajena falla, ignórala y dilo. No hagas git commit.

## Contrato de cada `<id>-conceptos.js`
Global con nombre `<Nombre>Conceptos` (p. ej. `InterferencialConceptos`), exportado con `module.exports` en Node, con: `MECANISMO`, `INDICACIONES`, `CONDICIONES` (`{id,label,nivel:'contra'|'precaucion',por}`), `aplicarAGuia(fichas, mecanismos)` y `AGENTES` (ids de la sección Agentes que quedan unificados). Debe sustituir la lista de seguridad e indicaciones del módulo (como hace TENS) sin tocar `electro-core.js`.
Usa `filter` y no `find` sobre `REF_AGENTS` (tiene un hueco).
**Fichas compartidas** (una ficha para varios módulos): una sola función `aplicarAGuia`, en un solo archivo, que cubra todos esos módulos distinguiendo claramente cada uno.
Dependencias en Node: `require` como en tens-conceptos.js. En el navegador se cargan scripts en orden: `*-core.js`, `*-conceptos.js`.

## Entrega
Pruebas propias en verde (`node --test tests/unif-*.test.js laboratorio/tests/*.test.js`). Informe breve con: archivos; **orden exacto de scripts** que debo añadir a `index.html` y a `laboratorio/index.html`; nombres globales e ids `AGENTES`; discrepancias de seguridad y cifras que el docente debe decidir; qué no leíste o no verificaste.
