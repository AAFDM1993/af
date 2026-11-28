# Centro por agente (diseño)

Fecha: 2026-11-27. Opción B elegida por el docente.

## Intención
La información de cada agente está repartida entre las secciones de la app y el laboratorio. Que el docente y el alumno elijan un agente y encuentren todo en un solo lugar.

## Metas
- Sección nueva **Agentes**, primera del menú: lista por grupos (Calor y frío, Luz y agua, Ultrasonido y láser, Magnetoterapia, Electroterapia, Otros).
- Al elegir un agente, dos vistas: **Ficha** (datos actuales de Referencia y Mecanismos) y **Laboratorio** (el módulo completo, con sus pestañas, dentro de la app).
- Agente solo en la app (Onda H, ondas de choque, terapia combinada): solo Ficha. Solo en el laboratorio (parafina, microcorrientes, exponenciales): solo Laboratorio. Se dice cuál falta.
- Ficha compartida (termoterapia para CHC y crioterapia; rusas para Kotz, EMS y VMS; galvánica y Trabert en un módulo) con rótulo que lo aclara.
- **Primero la seguridad:** el Simulador deja de aceptar agentes que la Referencia contraindica (marcapasos, embarazo, neoplasia, trombosis, metal) para galvánica, diadinámicas, alto voltaje, Trabert y terapia combinada, con pruebas.
- Entregar una tabla de contradicciones entre app y laboratorio para que el docente decida cada cifra.

## No metas / antimetas
- No cambiar ninguna cifra ni texto clínico (aparte de las exclusiones del Simulador). La fuente única de datos (opción C) queda para después, agente por agente.
- No quitar las secciones actuales ni el laboratorio independiente para proyectar.
- Antimeta: mostrar ficha y módulo como si coincidieran. En los agentes con diferencias conocidas aparece el aviso «La ficha y el laboratorio difieren en algunos valores; pendiente de revisión».

## Approaches
1. **Elegida (criterio mío):** el módulo se muestra en un marco (`iframe`) que carga `laboratorio/index.html?embed=1#id`. No chocan estilos ni variables entre las dos aplicaciones, funciona sin servidor y las animaciones se detienen al cerrar. Cuesta ajustar la altura del marco.
2. Montar los módulos dentro de la app (Shadow DOM): más integrado, pero carga unos 50 scripts en la misma página, con riesgo de nombres repetidos.
3. Solo enlaces entre ambas: era la opción A, descartada.

## Restricciones
- Scripts clásicos, sin internet ni dependencias; sirve abriendo `index.html` desde disco.
- Pruebas existentes en verde (`tests/`, `laboratorio/tests/`); sin marcas en `laboratorio/`.
- Usable en teléfono (360 px) y proyectado.

## A criterio del constructor
Estilo visual de la lista, orden dentro de cada grupo y mecanismo de altura del marco.
