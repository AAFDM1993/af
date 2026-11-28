/* EMS: conceptos unificados. Contiene además la lista de seguridad común de la ficha «rusa» (Kotz, EMS y VMS).
   Cifras: módulo del laboratorio (clase). Conceptos y seguridad: bibliografía (ver docs/unificacion/ems.md). */
var EmsConceptos = (function () {
  var M = (typeof EmsCore !== 'undefined') ? EmsCore : require('./ems-core.js');

  var MECANISMO = [
    '<strong>EMS (músculo inervado):</strong> el pulso despolariza los axones motores y el músculo se contrae a través de su nervio; requiere un nervio periférico íntegro.',
    '<strong>Frecuencia y contracción:</strong> a frecuencia baja cada pulso produce una sacudida; al subirla las sacudidas se suman en una contracción tetánica, más fuerte pero que fatiga antes. Por eso se intercalan reposos.',
    '<strong>Reclutamiento:</strong> a diferencia de la contracción voluntaria, no sigue el orden por tipo de fibra: depende sobre todo de la posición de las fibras respecto de los electrodos, y aumenta con la intensidad.'
  ];

  function I(tit, det) { return { tit: tit, det: det }; }
  var COMUN = {
    atrofia: I('Atrofia o hipotrofia por desuso', 'Prevención y recuperación tras inmovilización o cirugía, como complemento del ejercicio activo.'),
    fuerza: I('Fortalecimiento muscular', 'Se suma a la contracción voluntaria y al ejercicio. Tras la reconstrucción del ligamento cruzado anterior los resultados en fuerza son favorables; en función son irregulares.'),
    reeducacion: I('Reeducación muscular e inhibición por dolor articular', 'Facilita una contracción voluntaria insuficiente; sincronizada con el intento del paciente.'),
    deporte: I('Complemento del entrenamiento en personas sanas y deportistas', 'No sustituye al entrenamiento voluntario; la ganancia depende de lograr contracciones intensas.'),
    vientres: I('Fortalecimiento de vientres musculares', 'Indicación de la clase para VMS.')
  };
  var INDICACIONES = [
    COMUN.atrofia, COMUN.fuerza, COMUN.reeducacion, COMUN.vientres, COMUN.deporte,
    I('Circulación y edema por falta de movimiento', 'Bombeo muscular. No lo use en el edema inflamatorio.'),
    I('Electrostretching', 'Estiramiento del músculo acortado con estimulación de agonista y antagonista.'),
    I('Parálisis central y espasticidad', 'La reducción de la espasticidad es temporal.'),
    I('Incontinencia urinaria de esfuerzo', 'Junto con ejercicios del suelo pélvico; la clase no da parámetros para esta indicación.'),
    I('Dolor crónico', 'Protocolo de la clase.')
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('marcapasos', 'Marcapasos, desfibrilador u otro dispositivo electrónico implantado, o arritmia inestable', 'contra', 'la corriente puede interferir con el dispositivo o agravar la arritmia'),
    C('cardiopatia', 'Cardiopatías', 'contra', 'contraindicación de la clase; otra fuente las trata como precaución'),
    C('torax', 'Tórax y área cardíaca', 'contra', 'riesgo de arritmia o de interferir con la respiración'),
    C('craneo', 'Aplicación transcraneal o sobre el cerebro', 'contra', 'la corriente no debe atravesar el encéfalo'),
    C('seno-carotideo', 'Cara anterior o lateral del cuello (seno carotídeo)', 'contra', 'puede alterar la frecuencia cardíaca y la presión'),
    C('laringe', 'Zona de la laringe', 'contra', 'riesgo de espasmo'),
    C('mucosas', 'Mucosas', 'contra', 'no se estimulan con electrodos de superficie'),
    C('tromboflebitis', 'Trombosis arterial o venosa, o tromboflebitis', 'contra', 'riesgo de desprender un émbolo'),
    C('embarazo', 'Embarazo', 'contra', 'no se ha establecido la seguridad sobre el feto; nunca sobre abdomen, pelvis o zona lumbar'),
    C('diu', 'Dispositivo intrauterino (zona pélvica o abdominal)', 'contra', 'contraindicación descrita para la media frecuencia'),
    C('neoplasia', 'Tumor maligno o metástasis, confirmados o sospechados', 'contra', 'la estimulación podría favorecer su crecimiento o diseminación'),
    C('infeccion', 'Infección activa', 'contra', 'riesgo de diseminación'),
    C('inflamacion', 'Fase aguda inflamatoria', 'contra', 'la contracción puede agravar la inflamación'),
    C('fiebre', 'Fiebre', 'contra', 'no se aplica corriente a un paciente febril'),
    C('descompensada', 'Enfermedad crónica descompensada', 'contra', 'primero debe estabilizarse'),
    C('lesion-muscular', 'Rotura muscular o tendinosa, tendinitis o lesión por sobreuso', 'contra', 'la contracción puede agravar la lesión o retrasar la curación'),
    C('fractura', 'Fractura no consolidada', 'contra', 'la contracción puede desplazar el foco'),
    C('epifisiolisis', 'Epifisiólisis activa en menores', 'contra', 'la tracción muscular puede agravar el desplazamiento'),
    C('heridas', 'Heridas, hematomas recientes o lesiones de la piel bajo los electrodos', 'contra', 'la corriente se concentra: riesgo de quemadura'),
    C('hipersensibilidad', 'Hipersensibilidad cutánea o quemaduras', 'contra', 'mala tolerancia y daño de la piel'),
    C('anestesia', 'Sensibilidad disminuida o ausente', 'contra', 'no percibe la señal de alerta'),
    C('cognitivo', 'Deterioro cognitivo, trastorno mental o edad muy avanzada que impidan informar sensaciones', 'contra', 'no puede avisar de un exceso de intensidad'),
    C('isquemia', 'Zonas isquémicas', 'contra', 'poco aporte de sangre en la zona'),
    C('epilepsia', 'Epilepsia', 'contra', 'el estímulo puede desencadenar una crisis'),
    C('implantes', 'Osteosíntesis o endoprótesis en la zona', 'precaucion', 'controle la intensidad y la respuesta'),
    C('organos', 'Nervio frénico y nervios de esfínteres u órganos', 'precaucion', 'solo si el objetivo es actuar sobre esa función'),
    C('obesidad', 'Abundante tejido adiposo', 'precaucion', 'exige más intensidad y altera el resultado'),
    C('diatermia', 'Cercanía de equipos de onda corta o microondas', 'precaucion', 'pueden alterar la corriente aplicada'),
    C('agujetas', 'Dolor muscular tardío y calambres', 'precaucion', 'empiece con reposos largos y pocas contracciones, sobre todo en músculo atrofiado; vigile la intensidad')
  ];

  var EVIDENCIA = 'La estimulación neuromuscular sumada al ejercicio acelera la recuperación de fuerza tras la cirugía del ligamento cruzado anterior, con efecto irregular sobre la función. Tras la prótesis de rodilla mejora la activación del cuádriceps, pero la evidencia no basta para recomendarla de forma definitiva. La corriente rusa no ha demostrado ser más eficaz ni más cómoda que la pulsada bifásica para ganar fuerza.';

  function rango(a) { return a[0] + '–' + a[1]; }
  function parametros() {
    var t = rango(M.MINUTES) + ' min', pw = rango(M.PULSE_US) + ' µs · rectangular';
    return [['tonica', 'tónicas'], ['fasica', 'fásicas']].map(function (f) {
      return { mode: 'EMS — fibras ' + f[1], mc: 'c-purple', freq: rango(M.RANGES[f[0]]) + ' Hz', pw: pw, int: 'Motora; respete la recuperación entre ráfagas', time: t, effect: 'Trofismo y fuerza muscular' };
    }).concat(M.PROTOCOLS.slice(1).map(function (p) {
      return { mode: 'EMS — ' + p.nombre, mc: 'c-purple', freq: 'Según protocolo', pw: 'Según protocolo', int: 'Según protocolo', time: 'Según protocolo', effect: p.parametros };
    }));
  }

  M.CONDITIONS = CONDICIONES; /* el módulo usa esta misma lista */

  /* La ficha «rusa» es compartida: la reescribe KotzConceptos.aplicarAGuia (cubre Kotz, EMS y VMS). */
  function aplicarAGuia() {}

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, COMUN: COMUN, CONDICIONES: CONDICIONES, EVIDENCIA: EVIDENCIA, parametros: parametros, aplicarAGuia: aplicarAGuia, AGENTES: ['ems'] };
})();
if (typeof module !== 'undefined') module.exports = EmsConceptos;
