/* Ondas de choque (ficha sin módulo). Conceptos y seguridad: bibliografía (ver docs/unificacion/oc.md).
   El laboratorio no cubre este agente: los parámetros de la ficha no se cambian. */
var OndasChoqueConceptos = (function () {
  var MECANISMO = [
    '<strong>Impulso acústico:</strong> un aplicador introduce impulsos de presión que deforman el tejido y se reflejan en las interfases. Una forma de generarlos es con aire comprimido: un proyectil golpea el transmisor. En sentido físico estricto, las ondas de presión no son iguales que las ondas de choque.',
    '<strong>Reparación:</strong> el estrés mecánico y la cavitación estimulan la reparación, con neovascularización, factores de crecimiento y actividad de las células del hueso y del tendón, y pueden modificar los depósitos de calcio.',
    '<strong>Analgesia:</strong> se proponen varios mecanismos: acción sobre los nociceptores, compuerta del dolor, liberación de sustancias que inhiben el dolor y ruptura del círculo dolor-tensión muscular. No hay acuerdo sobre su importancia relativa.'
  ];

  var INDICACIONES = [
    { tit: 'Tendinopatía del hombro, con o sin calcificación', det: 'En cuadros refractarios al tratamiento habitual.' },
    { tit: 'Fascitis plantar y espolón calcáneo', det: 'Una de las aplicaciones con más estudios.' },
    { tit: 'Epicondilitis y epitrocleitis crónicas', det: 'En cuadros de larga evolución.' },
    { tit: 'Tendinopatías aquílea y rotuliana y otras lesiones tendinosas', det: 'Como complemento del ejercicio terapéutico.' },
    { tit: 'Puntos gatillo, fibrosis miotendinosa y síndrome de estrés tibial', det: 'Cuando otras medidas no bastan.' },
    { tit: 'Retardo de consolidación y seudoartrosis', det: 'Con indicación médica.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('infeccion', 'Infección del tejido blando o del hueso', 'contra', 'riesgo de agravarla o diseminarla'),
    C('epifisis', 'Epífisis abiertas, epifisiolisis, niños o inmadurez esquelética (menores de 18 años)', 'contra', 'daño del cartílago de crecimiento'),
    C('coagulacion', 'Trastornos de la coagulación o tratamiento anticoagulante', 'contra', 'riesgo de hematoma'),
    C('neoplasia', 'Tumor maligno', 'contra', 'riesgo de favorecer su diseminación'),
    C('embarazo', 'Embarazo', 'contra', 'seguridad no establecida'),
    C('marcapasos', 'Marcapasos', 'contra', 'puede interferir con el dispositivo'),
    C('tromboflebitis', 'Trombosis', 'contra', 'riesgo de desprender un trombo'),
    C('pulmon', 'Pulmón u otros tejidos con aire en el trayecto', 'contra', 'daño del tejido'),
    C('nervio-vaso', 'Nervios principales o superficiales y grandes vasos en el trayecto', 'contra', 'daño nervioso o vascular'),
    C('snc', 'Encéfalo, médula, cabeza y columna (con especial riesgo si hay osteoporosis severa)', 'contra', 'daño del sistema nervioso o del hueso'),
    C('polineuropatia', 'Polineuropatía diabética', 'contra', 'sensibilidad y reparación alteradas'),
    C('aguda', 'Inflamación aguda activa', 'contra', 'puede empeorarla'),
    C('corticoide', 'Tratamiento con corticoide en las 6 semanas previas', 'precaucion', 'más lesiones de la piel'),
    C('dosis-alta', 'Dosis altas', 'precaucion', 'hematomas, petequias y, a largo plazo, posible daño óseo; use dosis conservadoras')
  ];

  var EVIDENCIA = 'Una revisión citada en la bibliografía describe resultados favorables en varios cuadros musculoesqueléticos, con una parte de los estudios negativa o dudosa. La técnica sigue en estudio y los parámetros óptimos se están definiendo.';

  function lista(c) { return c.map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; '); }
  var CONTRA_HTML = '<strong>Contraindicado:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'contra'; })) +
    '. <strong>Precaución:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'precaucion'; })) + '.';

  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'oc'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '7'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.contra = CONTRA_HTML;
    f.evidencia = EVIDENCIA;
    m.name = 'Ondas de choque radiales — Estímulo mecánico';
    m.body = MECANISMO.join('<br><br>');
  }

  return { AGENTES: ['oc'], MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = OndasChoqueConceptos;
