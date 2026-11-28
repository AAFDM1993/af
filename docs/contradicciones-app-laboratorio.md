# Diferencias entre la app y el laboratorio: para decidir

Fecha: 2026-11-27. Salen de una revisión del código; no se contrastaron con tus PDF ni con la literatura. Confirma cada cita antes de corregir. La lista no es exhaustiva. **No se cambió ninguna cifra.** Anota tu decisión en la última columna.

## 1. Seguridad (decidir primero)

| Tema | App | Laboratorio | Decisión |
|---|---|---|---|
| Trabert, intensidad | 30–60 mA (`flujo.js`); 20–70 mA según modo y «requiere 30–80 mA» (`referencia.js`) | **Riesgo por encima de 10 mA** (`galvanica-core.js`) | |
| Trabert, duración | 15–20 min | 10 min | |
| Neoplasia en electroterapia | Contraindicada | La lista común no la incluye (`electro-core.js`) | |
| Implantes metálicos en interferencial y galvánica | Contraindicados | No figuran | |
| Ultrasonido y láser | Tienen contraindicaciones | **El módulo no tiene** | |
| TENS y dolor tumoral | Neoplasia activa en la zona contraindicada | «Dolor tumoral» como indicación (`lab-tens.js`) | |
| UV | Fármacos fotosensibilizantes contraindicados | No figuran | |
| Infrarrojo | Neoplasia contraindicada | No figura | |
| Epilepsia y embarazo en electroterapia | Según zona o control | Absolutos | |

## 2. Parámetros

| Agente | App | Laboratorio | Decisión |
|---|---|---|---|
| TENS convencional | 80–150 Hz, 50–80 µs, 20–40 min | 80–120 Hz, <150 µs, 15–30 min | |
| TENS acupuntura y burst | 2–10 Hz; burst 1–4 Hz en un sitio y 2–4 en otros | 1–20 Hz, >200 µs; burst 50–100 | |
| Frecuencias de endorfinas | 1–10 Hz (Mecanismos), 2–10 (Dolor) | 1–20 Hz | |
| Interferencial | 15–20 min | 10–15 min; agudo 100–160 Hz | |
| Galvánica | 0,03–0,05 y también 0,05–0,1 | 0,1–0,2 (marcaría insuficientes los de la app) | |
| Diadinámicas | DF 2–3, CP 4–6, LP 5–8 min | DF 1 + CP 5; DF 2 + LP 4 | |
| Alto voltaje | ~120 pps; 20–30 y 45–60 min | agudo 50–120 pps, 20 min; crónico 2–15, 10 min | |
| Rusas / Kotz | ráfagas de 50 Hz | 20 y 100 Hz | |
| VMS | fuerza 50–80 Hz | fásicas 40–80; tónicas 1–200 | |
| Láser, frecuencia por efecto | Tabla por rangos en Referencia | Otra asignación de efectos a los mismos Hz | |
| Láser, dosis | heridas 2–4 y subagudo 3–6 (la app se contradice); tendón y neuropatías 4–8 / 4–6 | 3–6 regenerativo; 2–4 antiálgico | |
| Láser 830 nm, penetración | 3–5 cm | modelo por capas (redacción) | |
| Ultrasonido por fase | Referencia: pulsado 20 %, 0,5–1,5 W/cm² | aguda 0,3–0,8 W/cm² | |
| Ultrasonido, dosificación | Calculadora en J/cm² por fase | SATA y energía | |
| CHC | 40–45 °C, 6–8 toallas, 15–20 min | tanque 70–76 °C, 2 toallas, 10 min | |
| Compresa fría | 0–15 °C, 10–20 min | −12 a −18 °C, 10–15 min | |
| Infrarrojo | 760–1400 nm, 40–60 cm, 15–20 min | 760–1500 nm, 60 cm, 10–30 min | |
| Piscina | 33–36 °C | 35–36 °C | |
| Hubbard y remolino | 36–40 °C | Hubbard 35–37; remolino 38–39 | |
| Magneto, consolidación | 1–10 Hz con 20–50 G o 5–30 G; Tiempos usa 50–150 G | retardo 100–200 G; fracturas 30–50 G | |
| Magneto, perfiles | 50–100 Hz, 30–100 G, 15–20 min | analgésico >50 Hz, 0–40 G, 30–60 min | |

## 3. Texto

| Tema | Detalle | Decisión |
|---|---|---|
| Magneto e implantes | La app titula una indicación «Pacientes con implantes metálicos o marcapasos» y en el detalle dice que el marcapasos la contraindica | |
| Magneto, contraindicaciones | App: embarazo en primer trimestre y tuberculosis. Laboratorio: embarazo sin matiz, enfermedad viral y micosis | |
