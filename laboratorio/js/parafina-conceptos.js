/* Parafina: conceptos unificados. La ficha «termo» la escribe ChcConceptos.aplicarAGuia (docs/unificacion/parafina.md). */
var ParafinaConceptos = (function () {
  var T = (typeof ParafinaCore !== 'undefined') ? ParafinaCore : require('./parafina-core.js');

  var MECANISMO = [
    '<strong>Calor por conducción:</strong> la parafina fundida cede calor lentamente y, por su baja conductividad y calor específico, se tolera sobre la piel a temperaturas que no se tolerarían con agua. Al solidificar emite además algo de radiación infrarroja.',
    '<strong>Efectos buscados:</strong> se adapta a los relieves de manos y pies; alivia el dolor y la rigidez y facilita la movilización inmediatamente posterior. La piel queda más suave y flexible.'
  ];

  var INDICACIONES = [
    { tit: 'Contracturas y rigidez articular', det: 'Localizadas, sobre todo en manos y pies; también rigidez matinal. Movilice justo después.' },
    { tit: 'Secuelas de fracturas de mano', det: 'Preparación para recuperar movilidad.' },
    { tit: 'Dedo en gatillo', det: 'Con la piel íntegra.' },
    { tit: 'Síndrome del túnel del carpo', det: 'Con precaución por tratarse de un nervio atrapado.' },
    { tit: 'Artrosis de mano', det: 'Sin signos de inflamación aguda.' },
    { tit: 'Afecciones reumáticas crónicas', det: 'En fase de remisión.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('herida', 'Heridas o lesiones de la piel', 'contra', 'la parafina contamina la herida y es difícil de retirar'),
    C('hongos', 'Hongos, dermatitis o infección en la zona', 'contra', 'riesgo de agravar la lesión y de contaminar el baño'),
    C('febril', 'Estado febril', 'contra', 'el calor agrava el cuadro'),
    C('sepsis', 'Sepsis o infección generalizada', 'contra', 'contraindicación del calor'),
    C('tuberculosis', 'Tuberculosis', 'contra', 'contraindicación bibliográfica'),
    C('sensibilidad', 'Trastorno de la sensibilidad', 'contra', 'no percibe el exceso de calor'),
    C('cognitivo', 'Deterioro cognitivo que impide informar sensaciones', 'contra', 'no puede avisar de un exceso de calor'),
    C('circulacion', 'Trastorno de la circulación o isquemia', 'contra', 'no disipa el calor'),
    C('tromboflebitis', 'Trombosis o tromboflebitis', 'contra', 'puede desprender un trombo'),
    C('hemorragia', 'Hemorragia activa, reciente o riesgo de sangrado', 'contra', 'la vasodilatación favorece el sangrado'),
    C('sinovitis', 'Sinovitis aguda o subaguda', 'contra', 'el calor aumenta la inflamación'),
    C('inflamacion', 'Inflamación aguda', 'contra', 'el calor aumenta la inflamación'),
    C('neoplasia', 'Neoplasias', 'contra', 'el calor puede favorecer su crecimiento o diseminación'),
    C('gestante', 'Gestantes', 'contra', 'riesgo para el feto; se evita en especial abdomen, zona lumbar y calentamiento extenso'),
    C('gonadas', 'Zona de las gónadas', 'contra', 'no se aplica calor sobre ellas'),
    C('cardiopatia', 'Enfermedad cardiovascular descompensada', 'contra', 'no tolera la demanda que impone el calor'),
    C('implantes', 'Implantes metálicos en la zona', 'contra', 'el metal concentra calor; una fuente lo trata como precaución'),
    C('insuficiencia-cardiaca', 'Insuficiencia cardíaca', 'precaucion', 'vigile la respuesta cardiovascular'),
    C('edema', 'Edema o tendencia a formarlo', 'precaucion', 'mantenga la zona elevada; evite la inmersión mantenida'),
    C('contrairritantes', 'Cremas contrairritantes aplicadas recientemente', 'precaucion', 'riesgo de quemadura'),
    C('desmielinizado', 'Nervios desmielinizados o atrapados', 'precaucion', 'el calor puede bloquear la conducción'),
    C('edad-extrema', 'Niño o adulto mayor', 'precaucion', 'menor regulación térmica; use el extremo bajo del rango')
  ];

  function parametros() {
    var k = T.CONST, capas = k.layersMin + '–' + k.layersMax + ' capas', t = k.minutesMin + '–' + k.minutesMax + ' min';
    return [
      { mode: 'Parafina por inmersión', mc: 'c-amber', freq: 'Mezcla cera:aceite ' + k.mixWaxParts + ':' + k.mixOilParts + ', ' + k.bathMinC + '–' + k.bathMaxC + ' °C', pw: '',
        int: capas + ' con ' + k.pauseSec + ' s de pausa; envolver en plástico y toalla', time: t, effect: 'Manos y pies: analgesia y menor rigidez' },
      { mode: 'Parafina por pincelado', mc: 'c-amber', freq: 'Parafina fundida con brocha', pw: '', int: capas + '; cubrir con plástico y toalla',
        time: t, effect: 'Zonas que no se pueden sumergir' }
    ];
  }

  T.CONDITIONS = CONDICIONES; /* el módulo usa estas mismas listas */
  T.INDICATIONS = INDICACIONES.map(function (i) { return i.tit + ': ' + i.det; });

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, AGENTES: ['parafina'] };
})();
if (typeof module !== 'undefined') module.exports = ParafinaConceptos;
