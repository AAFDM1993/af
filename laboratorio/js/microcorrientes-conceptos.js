/* Microcorrientes: conceptos unificados (solo laboratorio, sin ficha). Ver docs/unificacion/microcorrientes.md. */
var MicrocorrientesConceptos = (function () {
  var M = (typeof MicroCore !== 'undefined') ? MicroCore : require('./microcorrientes-core.js');

  var MECANISMO = [
    '<strong>Nivel subsensorial:</strong> corriente en el rango de los microamperios, parecida a la que generan las células; su carga no basta para excitar las fibras nerviosas periféricas ni produce contracción.',
    '<strong>Acción celular:</strong> se propone una acción directa sobre las células, sobre todo del tejido conjuntivo y vascular, orientada a la reparación de los tejidos.'
  ];
  var INDICACIONES = M.INDICATIONS.map(function (t) { return { tit: t }; });

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('marcapasos', 'Marcapasos, desfibrilador implantado o arritmias', 'contra', 'la corriente puede interferir con el dispositivo o con el ritmo cardíaco'),
    C('cardiopatia', 'Cardiopatías', 'contra', 'contraindicación de la clase'),
    C('ojos', 'Aplicación directa sobre los ojos', 'contra', 'contraindicación descrita para las microcorrientes'),
    C('hemofilia', 'Hemofilia', 'contra', 'contraindicación descrita para las microcorrientes'),
    C('neoplasia', 'Tumor maligno confirmado o sospechado', 'contra', 'la estimulación podría favorecer su crecimiento o diseminación'),
    C('embarazo', 'Embarazo', 'contra', 'no se ha establecido la seguridad; una fuente lo limita al primer trimestre'),
    C('seno-carotideo', 'Cara anterior o lateral del cuello (seno carotídeo)', 'contra', 'puede alterar la frecuencia cardíaca y la presión'),
    C('laringe', 'Zona de la laringe', 'contra', 'riesgo de espasmo'),
    C('mucosas', 'Mucosas', 'contra', 'no se estimulan'),
    C('tromboflebitis', 'Trombosis o tromboflebitis en la zona', 'contra', 'riesgo de desprender un émbolo'),
    C('heridas', 'Heridas o hematomas recientes', 'contra', 'la piel pierde su barrera; la úlcera en cicatrización se trata como indicación propia, con control de la infección'),
    C('hipersensibilidad', 'Hipersensibilidad cutánea o quemaduras', 'contra', 'mala tolerancia y daño de la piel'),
    C('anestesia', 'Zonas de anestesia o sensibilidad disminuida', 'contra', 'no percibe señales de alerta'),
    C('isquemia', 'Zonas isquémicas', 'contra', 'poco aporte de sangre en la zona'),
    C('epilepsia', 'Epilepsia', 'contra', 'contraindicación de la clase'),
    C('fiebre', 'Fiebre', 'contra', 'no se aplica corriente a un paciente febril'),
    C('descompensada', 'Enfermedad crónica descompensada', 'contra', 'primero debe estabilizarse'),
    C('cognitivo', 'Trastorno mental o deterioro cognitivo', 'contra', 'puede no informar bien lo que siente'),
    C('implantes', 'Osteosíntesis o endoprótesis (corriente monofásica)', 'precaucion', 'con corriente polarizada hay riesgo de quemadura química'),
    C('infeccion', 'Control de la infección en heridas', 'precaucion', 'electrodo o gasa nuevos en cada aplicación sobre la herida')
  ];

  M.CONDITIONS = CONDICIONES; /* el módulo usa esta misma lista */
  function aplicarAGuia() {} /* sin ficha en la guía */

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, aplicarAGuia: aplicarAGuia, AGENTES: ['microcorrientes'] };
})();
if (typeof module !== 'undefined') module.exports = MicrocorrientesConceptos;
