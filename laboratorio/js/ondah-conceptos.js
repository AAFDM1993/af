/* Onda H (ficha sin módulo de laboratorio). Los libros consultados no tratan esta terapia:
   solo la seguridad (común de electroterapia) tiene respaldo. Ver docs/unificacion/ondah.md. */
var OndaHConceptos = (function () {
  var S = (typeof InterferencialConceptos !== 'undefined') ? InterferencialConceptos : require('./interferencial-conceptos.js');

  var MECANISMO = [
    '<strong>Forma de onda exponencial bifásica:</strong> se propone que se tolera con poca sensación en la piel.',
    '<strong>Según la frecuencia:</strong> se propone analgesia por compuerta con frecuencias altas, y efectos sobre los opioides endógenos y la circulación con frecuencias bajas.',
    '<em>Este mecanismo no está respaldado por los libros de la asignatura.</em>'
  ];

  var SIN = 'Propuesta; sin respaldo en los libros de la asignatura.';
  var INDICACIONES = ['Neuropatía diabética periférica', 'Síndrome de dolor regional complejo', 'Dolor crónico neuropático (ciática, neuralgias)',
    'Edema crónico y linfedema', 'Neuropatía posquimioterapia y heridas crónicas'].map(function (t) { return { tit: t, det: SIN }; });

  var CONDICIONES = S.BASE();

  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'ondah'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '10'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.contra = S.contraHtml(CONDICIONES);
    f.freq_extra = null; /* afirmaciones sin respaldo; las frecuencias siguen en la tabla de parámetros */
    f.evidencia = 'Los libros de la asignatura no tratan esta terapia. Las cifras de eficacia que mostraba la ficha no se han comprobado y se retiraron.';
    m.body = MECANISMO.join('<br><br>');
  }

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, AGENTES: [], aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = OndaHConceptos;
