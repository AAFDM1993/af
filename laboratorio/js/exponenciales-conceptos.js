/* Corrientes exponenciales: conceptos unificados (solo laboratorio, sin ficha). Ver docs/unificacion/exponenciales.md. */
var ExponencialesConceptos = (function () {
  var X = (typeof ExponencialesCore !== 'undefined') ? ExponencialesCore : require('./exponenciales-core.js');

  var MECANISMO = [
    '<strong>Acomodación:</strong> ante una subida lenta de la intensidad, el nervio y el músculo inervado se acomodan y necesitan más intensidad; el músculo denervado pierde esa capacidad y puede estimularse de forma selectiva con pulsos largos.',
    '<strong>Músculo denervado:</strong> la corriente actúa directamente sobre la fibra muscular. Puede retrasar la atrofia, pero no se ha demostrado que facilite la reinervación.'
  ];
  var INDICACIONES = [
    { tit: 'Músculos denervados (parálisis periférica)', det: 'Para retrasar la atrofia; no se ha demostrado que facilite la reinervación y las mejoras funcionales pueden no mantenerse al suspender.' },
    { tit: 'Trastornos circulatorios por fallas del sistema neurovegetativo', det: 'Indicación de la clase (fibra lisa).' },
    { tit: 'Trastorno circulatorio de tipo arterial', det: 'Indicación de la clase; nunca sobre zonas isquémicas.' },
    { tit: 'Edemas', det: 'Indicación de la clase.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('marcapasos', 'Marcapasos o desfibrilador implantado, o arritmia inestable', 'contra', 'la corriente puede interferir con el dispositivo o agravar la arritmia'),
    C('cardiopatia', 'Cardiopatías', 'contra', 'contraindicación de la clase'),
    C('torax', 'Tórax', 'contra', 'evite que la corriente alcance el corazón o la respiración'),
    C('seno-carotideo', 'Cara anterior o lateral del cuello (seno carotídeo)', 'contra', 'puede alterar la frecuencia cardíaca y la presión'),
    C('laringe', 'Zona de la laringe', 'contra', 'riesgo de espasmo'),
    C('mucosas', 'Mucosas', 'contra', 'no se estimulan'),
    C('tromboflebitis', 'Trombosis o tromboflebitis', 'contra', 'riesgo de desprender un émbolo'),
    C('embarazo', 'Embarazo', 'contra', 'no se ha establecido la seguridad sobre el feto; nunca sobre el abdomen'),
    C('neoplasia', 'Tumor maligno o metástasis', 'contra', 'la estimulación podría favorecer su crecimiento o diseminación'),
    C('infeccion', 'Infección activa', 'contra', 'riesgo de diseminación'),
    C('fiebre', 'Fiebre', 'contra', 'no se aplica corriente a un paciente febril'),
    C('descompensada', 'Enfermedad crónica descompensada', 'contra', 'primero debe estabilizarse'),
    C('heridas', 'Heridas, hematomas recientes o lesiones de la piel', 'contra', 'la corriente se concentra: riesgo de quemadura'),
    C('cicatriz', 'Áreas cicatriciales bajo los electrodos', 'contra', 'no se colocan electrodos sobre cicatrices'),
    C('hipersensibilidad', 'Hipersensibilidad cutánea o quemaduras', 'contra', 'mala tolerancia y daño de la piel'),
    C('anestesia', 'Zonas de anestesia o sensibilidad disminuida', 'contra', 'no percibe el ardor de alerta: quemadura sin aviso'),
    C('cognitivo', 'Deterioro cognitivo, trastorno mental o edad muy avanzada que impidan informar sensaciones', 'contra', 'no puede avisar de un exceso de intensidad'),
    C('isquemia', 'Zonas isquémicas', 'contra', 'poco aporte de sangre en la zona'),
    C('epilepsia', 'Epilepsia', 'contra', 'el estímulo puede desencadenar una crisis'),
    C('implantes', 'Osteosíntesis o endoprótesis en la zona', 'precaucion', 'con corriente polarizada hay riesgo de quemadura química'),
    C('neurovegetativa', 'Respuestas neurovegetativas exageradas', 'precaucion', 'vigile mareo, sudoración o cambios de presión'),
    C('organos', 'Nervio frénico y nervios de esfínteres u órganos', 'precaucion', 'solo si el objetivo es actuar sobre esa función'),
    C('fatiga', 'Fatiga del músculo denervado', 'precaucion', 'deje pausas amplias y observe la calidad de la contracción')
  ];

  X.CONDITIONS = CONDICIONES; /* el módulo usa esta misma lista */
  function aplicarAGuia() {} /* sin ficha en la guía */

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, aplicarAGuia: aplicarAGuia, AGENTES: ['exponenciales'] };
})();
if (typeof module !== 'undefined') module.exports = ExponencialesConceptos;
