/* Onda H (ficha sin módulo de laboratorio). Mecanismo, indicaciones y evidencia: revisiones publicadas;
   seguridad: lista común de electroterapia. Ver docs/unificacion/ondah.md. */
var OndaHConceptos = (function () {
  var S = (typeof InterferencialConceptos !== 'undefined') ? InterferencialConceptos : require('./interferencial-conceptos.js');

  var MECANISMO = [
    '<strong>Forma de onda bifásica:</strong> produce contracciones musculares que no fatigan, con las que se busca favorecer el flujo sanguíneo y linfático y la función del nervio.',
    '<strong>Según la frecuencia:</strong> se usa a frecuencia muy baja (alrededor de 2 Hz) o alta (alrededor de 60 Hz). Para la analgesia se propone la activación de las vías descendentes que inhiben el dolor.'
  ];

  var INDICACIONES = [
    { tit: 'Dolor crónico de partes blandas', det: 'Como complemento no farmacológico, junto con ejercicio.' },
    { tit: 'Dolor neuropático', det: 'Incluida la neuropatía diabética.' },
    { tit: 'Recuperación de la función', det: 'Mejoría de la función y menor consumo de analgésicos en el dolor crónico.' }
  ];

  var CONDICIONES = S.BASE();

  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'ondah'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '10'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.contra = S.contraHtml(CONDICIONES);
    f.freq_extra = null;
    f.evidencia = 'Un metaanálisis (2008) y revisiones de 2021 y 2023 describen menos dolor, mejor función y menor uso de analgésicos en el dolor crónico, con evidencia de calidad moderada.';
    m.body = MECANISMO.join('<br><br>');
  }

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, AGENTES: [], aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = OndaHConceptos;
