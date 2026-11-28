/* Diadinámicas: conceptos unificados. Cifras: diadinamicas-core.js (clase).
   Conceptos y seguridad: bibliografía (docs/unificacion/diadinamicas.md). */
var DiadConceptos = (function () {
  var D = (typeof DiadCore !== 'undefined') ? DiadCore : require('./diadinamicas-core.js');
  var S = (typeof InterferencialConceptos !== 'undefined') ? InterferencialConceptos : require('./interferencial-conceptos.js');

  var MECANISMO = [
    '<strong>Corriente alterna rectificada:</strong> son semiondas de baja frecuencia. La rectificación de media onda da la monofásica (MF) y la de onda completa la difásica (DF); al alternarlas o interrumpirlas se obtienen CP, LP y RS.',
    '<strong>Componente galvánico:</strong> conservan parte de corriente continua, con efectos químicos bajo los electrodos y riesgo de quemadura si se excede la intensidad.',
    '<strong>Analgesia:</strong> la DF eleva pronto el umbral sensitivo, pero se produce acomodación; las modulaciones cambian el estímulo y la retrasan.',
    '<strong>Circulación y músculo:</strong> las fases con contracción actúan como bomba muscular y ayudan a reabsorber el edema. Su acción es superficial.'
  ];

  var INDICACIONES = [
    { tit: 'Dolor agudo y subagudo, traumático o inflamatorio', det: 'Base DF y después LP o CP.' },
    { tit: 'Mialgias, lumbociatalgia y síndrome radicular', det: 'LP.' },
    { tit: 'Neuralgias y actuación sobre la cadena simpática', det: 'DF.' },
    { tit: 'Edema, celulitis y trastornos circulatorios', det: 'CP.' },
    { tit: 'Miogelosis y tejido conjuntivo', det: 'MF.' },
    { tit: 'Hipotrofia y potenciación muscular', det: 'RS.' },
    { tit: 'Artropatías degenerativas (cadera, rodilla)', det: 'Combinación DF y CP.' }
  ];

  var CONDICIONES = S.BASE({}, [
    { id: 'abdomen-algia', label: 'Dolor abdominal', nivel: 'contra', por: 'contraindicación descrita en la bibliografía para las diadinámicas' }
  ]);

  function rango(a) { return a[0] === a[1] ? String(a[0]) : a[0] + '–' + a[1]; }
  function parametros() {
    return D.CURRENTS.map(function (c) {
      var comb = D.COMBINED.filter(function (x) { return x.nombre.indexOf('+ ' + c.id + ' ') > -1; })
        .map(function (x) { return x.nombre; })[0];
      return { mode: c.nombre, mc: 'c-red', freq: c.id === 'CP' ? '50 y 100 Hz alternados' : (c.id === 'LP' ? 'MF y DF alternadas' : c.hz + ' Hz'),
        pw: 'Semionda ' + c.pulseMs + ' ms' + (c.pauseMs ? '' : ' sin pausa'), int: c.sensacion,
        time: 'Base DF ' + rango(D.DOSIS.baseDfMin) + ' min' + (comb ? ' · combinada: ' + comb : '') + ' · ' + rango(D.DOSIS.sesiones) + ' sesiones (máximo ' + D.DOSIS.sesionesMax + ')',
        effect: c.efecto + '. ' + c.indicacion };
    });
  }

  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'diad'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '9'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = S.contraHtml(CONDICIONES);
    f.freq_extra = null; /* incluía una progresión y un modo (MM) que el laboratorio no usa */
    f.evidencia = 'La bibliografía consultada aporta sobre todo series clínicas sin grupo de comparación; la solidez de la evidencia no se verificó.';
    m.body = MECANISMO.join('<br><br>');
  }

  D.CONDITIONS = CONDICIONES;

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, AGENTES: ['diadinamicas'], parametros: parametros, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = DiadConceptos;
