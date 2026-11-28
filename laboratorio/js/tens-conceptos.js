/* TENS: conceptos unificados. Una sola fuente para la ficha de la guía y el módulo del laboratorio.
   Cifras: módulo del laboratorio (clase). Conceptos y seguridad: bibliografía (ver docs/unificacion/tens.md). */
var TensConceptos = (function () {
  var T = (typeof TensCore !== 'undefined') ? TensCore : require('./tens-core.js');

  var MECANISMO = [
    '<strong>Compuerta medular (alta frecuencia, nivel sensitivo):</strong> la estimulación activa las fibras A-beta, que no transmiten dolor, y su actividad inhibe en la médula el paso de la señal dolorosa. El efecto se concentra mientras se aplica, y puede prolongarse si rompe el ciclo dolor-espasmo-dolor.',
    '<strong>Opioides endógenos (baja frecuencia, nivel motor):</strong> las contracciones breves y repetidas favorecen la liberación de endorfinas y encefalinas, con una analgesia que dura horas. La alta frecuencia también puede activar receptores opioides.',
    '<strong>Tolerancia y acomodación:</strong> con el uso repetido puede disminuir el efecto desde el cuarto o quinto día; modular la frecuencia la retrasa.'
  ];

  var INDICACIONES = [
    { tit: 'Dolor agudo, incluido el posoperatorio', det: 'Modo convencional.' },
    { tit: 'Dolor crónico musculoesquelético', det: 'Algias vertebrales, hombro doloroso, artrosis de rodilla, pseudoartrosis. En la lumbalgia crónica la eficacia es incierta.' },
    { tit: 'Dolor neuropático', det: 'Neuralgias, radiculopatías, neuropatía diabética, miembro fantasma y muñón doloroso, síndrome de dolor regional complejo.' },
    { tit: 'Dolor traumático y cicatrices dolorosas', det: 'Esguinces, tendinitis y contracturas; evite los modos con contracción si el músculo o el tendón están lesionados.' },
    { tit: 'Procedimientos dolorosos', det: 'Modo breve e intenso.' },
    { tit: 'Dolor oncológico', det: 'Solo con indicación médica. Nunca sobre el tumor; ver contraindicaciones.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('marcapasos', 'Marcapasos, desfibrilador implantado o arritmia inestable', 'contra', 'la corriente puede interferir con el dispositivo o agravar la arritmia'),
    C('cardiopatia', 'Cardiopatías', 'contra', 'la clase y la bibliografía en español las contraindican; otra fuente las trata como precaución'),
    C('seno-carotideo', 'Cara anterior o lateral del cuello (seno carotídeo)', 'contra', 'puede alterar la frecuencia cardíaca y la presión'),
    C('laringe', 'Zona de la laringe', 'contra', 'riesgo de espasmo'),
    C('mucosas', 'Mucosas', 'contra', 'no se estimulan'),
    C('tromboflebitis', 'Trombosis o tromboflebitis en la zona', 'contra', 'riesgo de desprender un trombo'),
    C('embarazo', 'Embarazo (abdomen y zona lumbar)', 'contra', 'no se ha establecido la seguridad sobre el feto; el uso durante el parto requiere supervisión específica'),
    C('neoplasia', 'Tumor maligno confirmado o sospechado', 'contra', 'la estimulación podría favorecer su crecimiento o diseminación'),
    C('heridas', 'Heridas, hematomas recientes o lesiones de la piel bajo los electrodos', 'contra', 'la piel pierde su barrera y la corriente se concentra: riesgo de quemadura'),
    C('hipersensibilidad', 'Hipersensibilidad cutánea o quemaduras', 'contra', 'mala tolerancia y daño de la piel'),
    C('anestesia', 'Sensibilidad disminuida o ausente', 'contra', 'no percibe el ardor de alerta: quemadura sin aviso'),
    C('cognitivo', 'Deterioro cognitivo que impide informar sensaciones', 'contra', 'no puede avisar de un exceso de intensidad'),
    C('isquemia', 'Zonas isquémicas', 'contra', 'poco aporte de sangre para disipar los efectos de la corriente'),
    C('epilepsia', 'Epilepsia', 'contra', 'el estímulo puede desencadenar una crisis; la zona craneal es la de mayor riesgo'),
    C('implantes', 'Endoprótesis u osteosíntesis en la zona', 'precaucion', 'con corriente polarizada hay riesgo de quemadura química'),
    C('neurovegetativa', 'Respuestas neurovegetativas exageradas', 'precaucion', 'vigile mareo, sudoración o cambios de presión'),
    C('lesion-muscular', 'Rotura muscular o tendinosa (modos con contracción)', 'precaucion', 'las contracciones pueden retrasar la curación; use el modo sensitivo'),
    C('agujetas', 'Baja frecuencia en sesiones largas', 'precaucion', 'las contracciones repetidas pueden dejar dolor muscular tardío')
  ];

  function lista(c) { return c.map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; '); }
  var CONTRA_HTML = '<strong>Contraindicado:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'contra'; })) +
    '. <strong>Precaución:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'precaucion'; })) + '.';

  function rango(a) { return a[0] === a[1] ? String(a[0]) : a[0] + '–' + a[1]; }
  function parametros() {
    return T.MODES.map(function (m) {
      return { mode: m.nombre.split(' (')[0], mc: 'c-blue', freq: rango(m.hz) + ' Hz', pw: m.pulseTxt, int: m.intensidad,
        time: rango(m.minutos) + ' min', effect: m.modulacion + '. Inicio: ' + m.inicio.toLowerCase() + '; duración: ' + m.duracionEfecto.toLowerCase() };
    });
  }

  /* Reescribe la ficha y el mecanismo de la guía con estos mismos datos. */
  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'tens'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '1'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = CONTRA_HTML;
    f.freq_extra = null; /* repetía frecuencias con otros valores */
    f.evidencia = 'La calidad de los ensayos es desigual y la técnica varía mucho entre estudios. Hay datos favorables en dolor agudo y posoperatorio, sobre todo con estímulo intenso y no doloroso; en la lumbalgia crónica la eficacia es incierta.';
    m.body = MECANISMO.join('<br><br>');
  }

  T.CONDITIONS = CONDICIONES; /* el módulo usa esta misma lista */

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = TensConceptos;
