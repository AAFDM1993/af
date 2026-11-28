/* Crioterapia: conceptos unificados. La ficha «termo» la escribe ChcConceptos.aplicarAGuia (docs/unificacion/crioterapia.md). */
var CrioConceptos = (function () {
  var T = (typeof CrioCore !== 'undefined') ? CrioCore : require('./crioterapia-core.js');

  var MECANISMO = [
    '<strong>Vascular y metabólico:</strong> el frío causa vasoconstricción y reduce el flujo, el metabolismo, la permeabilidad capilar y la liberación de mediadores, por lo que limita la inflamación y el edema agudos. Las aplicaciones largas pueden producir vasodilatación inducida por frío, sobre todo en las zonas distales.',
    '<strong>Neuromuscular:</strong> enlentece la conducción nerviosa, eleva el umbral del dolor (compuerta medular y menor conducción en fibras A-delta), rompe el ciclo dolor-espasmo y reduce transitoriamente la espasticidad. El enfriamiento prolongado disminuye por un tiempo la fuerza.'
  ];

  var INDICACIONES = [
    { tit: 'Procesos inflamatorios y dolorosos agudos', det: 'Desde el inicio y mientras la zona siga caliente.' },
    { tit: 'Cuadros postraumáticos agudos', det: 'Junto con compresión y elevación para controlar el edema.' },
    { tit: 'Dolor y prurito', det: 'Efecto analgésico.' },
    { tit: 'Quemaduras y cuadros con aumento de la temperatura local', det: 'Nunca sobre heridas abiertas.' },
    { tit: 'Espasticidad', det: 'Reducción transitoria, previa al trabajo funcional.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('raynaud', 'Trastornos vasculares periféricos o síndrome de Raynaud', 'contra', 'el frío agrava el vasoespasmo'),
    C('hipersensibilidad', 'Hipersensibilidad al frío o pérdida de la sensibilidad', 'contra', 'riesgo de lesión por frío sin percibirlo'),
    C('intolerancia', 'Intolerancia al frío', 'contra', 'dolor intenso y cambios de color'),
    C('crioglobulinemia', 'Crioglobulinemia u otras hemolisinas y aglutininas por frío', 'contra', 'riesgo de isquemia y reacción general'),
    C('hemoglobinuria', 'Hemoglobinuria paroxística por frío', 'contra', 'el frío destruye eritrocitos'),
    C('buerger', 'Tromboflebitis obliterante (Buerger) o circulación arterial afectada', 'contra', 'la vasoconstricción compromete la irrigación'),
    C('vasoespasmo', 'Afecciones con vasoespasmos', 'contra', 'el frío los desencadena'),
    C('urticaria', 'Urticaria al frío', 'contra', 'reacción al estímulo frío'),
    C('arterioesclerosis', 'Arterioesclerosis', 'contra', 'el frío agrava la alteración de la luz vascular'),
    C('nervio-regeneracion', 'Nervio periférico en regeneración', 'contra', 'puede retrasar la recuperación'),
    C('heridas', 'Heridas abiertas o infección cutánea en la zona', 'contra', 'retrasa la cicatrización; una fuente admite lesiones superficiales con precaución'),
    C('anestesia', 'Anestesia local reciente en la zona', 'contra', 'no percibe el daño'),
    C('cognitivo', 'Deterioro cognitivo que impide informar sensaciones', 'contra', 'no puede avisar; una fuente lo trata como precaución'),
    C('nervio-superficial', 'Rama nerviosa principal superficial', 'precaucion', 'riesgo de bloqueo de la conducción: vigile hormigueo o adormecimiento'),
    C('hipertension', 'Hipertensión', 'precaucion', 'el frío puede elevar la presión: vigile'),
    C('edad-extrema', 'Niño o adulto mayor', 'precaucion', 'peor regulación térmica y comunicación')
  ];

  var DOSIS = {
    'bolsa-hielo': ['Hielo picado en bolsa de plástico, sobre la piel', 'Fijada con toalla o venda'],
    'cold-pack': ['Gel enfriado a −12 / −18 °C', 'Sobre toalla'],
    'toalla-fria': ['Toallas en hielo picado con agua', 'Cambiar cada 4–5 min'],
    criomasaje: ['Hielo; no menor de −15 °C (dato de la clase)', 'Movimientos lentos y enérgicos'],
    spray: ['3–4 barridos, recipiente a 45°', 'Siguiendo las fibras musculares']
  };
  function parametros() {
    return T.METHODS.map(function (m) {
      return { mode: m.nombre, mc: 'c-blue', freq: DOSIS[m.id][0], pw: '', int: DOSIS[m.id][1],
        time: m.minMin === null ? 'Sin tiempo fijo' : m.minMin + '–' + m.maxMin + ' min',
        effect: 'Frío por ' + (m.tipo === 'conduccion' ? 'conducción' : 'convección') + (m.id === 'spray' ? ': puntos gatillo y contracturas' : ': analgesia y control de la inflamación') };
    });
  }

  T.CONDITIONS = CONDICIONES; /* el módulo usa estas mismas listas */
  T.INDICATIONS = INDICACIONES.map(function (i) { return i.tit + ': ' + i.det; });

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, AGENTES: ['crioterapia'] };
})();
if (typeof module !== 'undefined') module.exports = CrioConceptos;
