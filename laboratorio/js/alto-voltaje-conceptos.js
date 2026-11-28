/* Alto voltaje: conceptos unificados. Cifras: alto-voltaje-core.js (clase).
   Conceptos y seguridad: bibliografía (docs/unificacion/alto-voltaje.md). */
var AltoVoltajeConceptos = (function () {
  var A = (typeof AltoVoltajeCore !== 'undefined') ? AltoVoltajeCore : require('./alto-voltaje-core.js');
  var S = (typeof InterferencialConceptos !== 'undefined') ? InterferencialConceptos : require('./interferencial-conceptos.js');

  var MECANISMO = [
    '<strong>Pulsos monofásicos de doble pico:</strong> son muy breves, de voltaje alto y separados por pausas largas. La carga media es baja: resulta cómoda y no se le atribuyen efectos térmicos ni químicos apreciables.',
    '<strong>Analgesia:</strong> estimula los nervios sensitivos y modula el dolor.',
    '<strong>Edema inflamatorio:</strong> en modelos animales, la polaridad negativa sin contracción retrasa su formación; se proponen la repulsión de proteínas y una menor permeabilidad de los vasos pequeños.',
    '<strong>Cicatrización:</strong> la polaridad mantenida orienta la migración de las células (galvanotaxia), imitando la corriente de lesión del propio tejido.'
  ];

  var INDICACIONES = [
    { tit: 'Dolor agudo', det: 'Electrodos sobre la zona dolorosa.' },
    { tit: 'Dolor crónico', det: 'Electrodo activo más pequeño sobre la zona de dolor.' },
    { tit: 'Inflamación y edema', det: 'La evidencia sobre edema agudo procede sobre todo de animales.' },
    { tit: 'Heridas abiertas y úlceras por presión', det: 'Solo con indicación expresa y control de la infección.' },
    { tit: 'Trastornos de la circulación', det: 'Indicación de la clase.' },
    { tit: 'Espasmo o contractura de defensa', det: 'Indicación de la bibliografía.' }
  ];

  var CONDICIONES = S.BASE({
    heridas: { label: 'Hematomas recientes, dermatitis o lesiones de la piel bajo los electrodos (salvo la herida que se trata con indicación expresa)', por: 'la corriente se concentra en la piel dañada' }
  }, [
    { id: 'epifisis', label: 'Epífisis de crecimiento abiertas', nivel: 'precaucion', por: 'solo con supervisión especializada' }
  ]);

  function rango(a) { return a[0] === a[1] ? String(a[0]) : a[0] + '–' + a[1]; }
  function parametros() {
    return [['agudo', 'Dolor agudo', 'Electrodos sobre la zona dolorosa'], ['cronico', 'Dolor crónico', 'Electrodo activo más pequeño sobre la zona de dolor']].map(function (x) {
      var d = A.DOSIS[x[0]];
      return { mode: x[1], mc: 'c-orange', freq: rango(d.hz) + ' Hz', pw: 'Doble pico monofásico (forma fija) · ciclo continuo',
        int: 'Más de ' + A.DOSIS.voltajeMin + ' V, sensación agradable · polaridad positiva o negativa', time: d.minutos + ' min', effect: x[2] };
    });
  }

  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'hvpc'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '11'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = S.contraHtml(CONDICIONES);
    f.freq_extra = null; /* tiempos y frecuencias distintos de los del laboratorio */
    f.evidencia = 'Según la bibliografía, es la forma de corriente usada en la mayoría de los estudios favorables sobre cicatrización de heridas. Para el edema agudo los datos favorables son sobre todo en animales.';
    m.body = MECANISMO.join('<br><br>');
  }

  A.CONDITIONS = CONDICIONES;

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, AGENTES: ['alto-voltaje'], parametros: parametros, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = AltoVoltajeConceptos;
