/* Galvánica y Trabert: conceptos unificados. La guía tiene dos fichas («galv» y «trabert») y el laboratorio un solo módulo.
   Cifras: galvanica-core.js (clase). Conceptos y seguridad: bibliografía (docs/unificacion/galvanica.md). */
var GalvanicaConceptos = (function () {
  var G = (typeof GalvanicaCore !== 'undefined') ? GalvanicaCore : require('./galvanica-core.js');
  var S = (typeof InterferencialConceptos !== 'undefined') ? InterferencialConceptos : require('./interferencial-conceptos.js');

  /* ----- Corriente galvánica (ficha «galv») ----- */
  var MECANISMO = [
    '<strong>Corriente continua:</strong> fluye en un solo sentido y con intensidad constante, de modo que mueve iones y produce reacciones químicas bajo cada electrodo.',
    '<strong>Cátodo (negativo):</strong> reacción alcalina; atrae cationes, excita, produce vasodilatación y favorece el trofismo.',
    '<strong>Ánodo (positivo):</strong> reacción ácida; atrae aniones, seda, produce vasoconstricción y alivia el dolor congestivo.',
    '<strong>Iontoforesis:</strong> el fármaco ionizado se coloca bajo el electrodo de su misma carga, que lo repele hacia el tejido. Penetra poco y su efecto es sobre todo local.'
  ];
  var INDICACIONES = [
    { tit: 'Lesiones inflamatorias locales', det: 'Traumatismos, contusiones, esguinces y procesos reumáticos en fase subaguda.' },
    { tit: 'Neuralgia postherpética y otras neuralgias o neuritis', det: 'Indicación de la clase, ampliada con la bibliografía.' },
    { tit: 'Dolores crónicos', det: 'Efecto sedante bajo el ánodo.' },
    { tit: 'Anestésico local (iontoforesis)', det: 'Confirme alergias y la polaridad del fármaco.' },
    { tit: 'Miositis osificante traumática', det: 'Indicación de la clase.' },
    { tit: 'Neuropatías periféricas por atrapamiento', det: 'Indicación de la clase.' },
    { tit: 'Trastornos circulatorios y úlceras de mala cicatrización', det: 'Los electrodos van alrededor de la lesión, sobre piel íntegra.' }
  ];

  /* ----- Corriente de Trabert (ficha «trabert») ----- */
  var MECANISMO_TRABERT = [
    '<strong>Pulsos rectangulares monofásicos:</strong> corriente continua interrumpida de forma fija. Conserva un componente galvánico, por lo que también puede quemar.',
    '<strong>Analgesia:</strong> estimula las fibras aferentes gruesas y frena la señal dolorosa en la médula (compuerta); actúa además por contrairritación.',
    '<strong>Circulación y músculo:</strong> favorece la vasodilatación regional y la relajación muscular.',
    '<strong>Acomodación:</strong> la sensación disminuye durante la sesión y hay que reajustar la intensidad.'
  ];
  var INDICACIONES_TRABERT = [
    { tit: 'Dolor vertebral', det: 'Técnica bipolar paravertebral.' },
    { tit: 'Dolor muscular, articular o por contracturas', det: 'Mayor efecto en estructuras superficiales.' },
    { tit: 'Dolor postraumático', det: 'Una fuente la indica en fases aguda y subaguda; otra destaca el dolor crónico.' },
    { tit: 'Dolor radicular y de troncos nerviosos', det: 'Aplicación por segmento o sobre el trayecto nervioso.' }
  ];

  var CONDICIONES = S.BASE({
    implantes: { label: 'Implantes metálicos, endoprótesis u osteosíntesis en la zona', nivel: 'contra', por: 'con corriente polarizada hay riesgo de quemadura química' }
  }, [
    { id: 'cicatrices', label: 'Cicatrices importantes bajo los electrodos', nivel: 'contra', por: 'la piel conduce de forma desigual y puede quemarse' },
    { id: 'alergia-farmaco', label: 'Alergia o sensibilidad al fármaco (solo iontoforesis)', nivel: 'contra', por: 'el fármaco penetra por la piel y puede provocar una reacción; revise también las contraindicaciones propias del fármaco' },
    { id: 'ionto-permeabilidad', label: 'Calor, hielo o ultrasonido previos en la zona (solo iontoforesis)', nivel: 'contra', por: 'cambian la permeabilidad de la piel y la dosis que penetra' }
  ]);

  function es(n) { return String(n).replace('.', ','); }
  function rango(a) { return a[0] === a[1] ? es(a[0]) : es(a[0]) + '–' + es(a[1]); }
  function densidad() { var r = G.galvanicRange(1); return rango([r.minMA, r.maxMA]) + ' mA/cm² de electrodo'; }
  function parametros() {
    function fila(modo, efecto) {
      return { mode: modo, mc: 'c-gold', freq: 'Corriente continua', pw: 'Continua', int: densidad(),
        time: rango(G.DOSIS.minutos) + ' min · sesiones diarias, hasta ' + G.DOSIS.sesionesMax, effect: efecto };
    }
    return [fila('Ánodo sobre la zona', 'Sedante: reacción ácida y vasoconstricción'),
      fila('Cátodo sobre la zona', 'Estimulante: reacción alcalina y vasodilatación'),
      fila('Iontoforesis', 'Introducción del fármaco bajo el electrodo de su misma carga')];
  }
  function parametrosTrabert() {
    var t = G.TRABERT, hz = Math.round(G.trabertFreq(t.pulsoMs, t.pausaMs));
    function fila(modo, efecto) {
      return { mode: modo, mc: 'c-lime', freq: hz + ' Hz', pw: 'Pulso ' + t.pulsoMs + ' ms · pausa ' + t.pausaMs + ' ms',
        int: 'Hasta ' + t.maxMA + ' mA', time: t.minutos + ' min', effect: efecto };
    }
    return [fila('Paravertebral (bipolar)', 'Dolor vertebral; si es difuso, invertir la polaridad a los ' + t.invertirMin + ' min'),
      fila('Zona dolorosa o trayecto nervioso', 'Cátodo en la zona de dolor y ánodo cerrando el circuito')];
  }

  function aplicarAGuia(fichas, mecanismos) {
    function ficha(id) { return fichas.filter(function (x) { return x && x.id === id; })[0]; }
    function mec(num) { return mecanismos.filter(function (x) { return x && x.num === num; })[0]; }

    var g = ficha('galv');
    g.mecanismo = MECANISMO.join('<br><br>');
    g.indicaciones = INDICACIONES;
    g.params = parametros();
    g.contra = S.contraHtml(CONDICIONES);
    g.freq_extra = null; /* densidades y polaridades de fármacos distintas de las del laboratorio */
    g.evidencia = 'En la iontoforesis es difícil precisar la dosis que penetra. La bibliografía cita estudios favorables con corticoide en epicondilitis y fascitis plantar.';
    mec('8').body = MECANISMO.join('<br><br>');

    var t = ficha('trabert');
    t.mecanismo = MECANISMO_TRABERT.join('<br><br>');
    t.indicaciones = INDICACIONES_TRABERT;
    t.params = parametrosTrabert();
    t.contra = S.contraHtml(CONDICIONES.filter(function (c) { return c.id !== 'alergia-farmaco' && c.id !== 'ionto-permeabilidad'; }));
    t.freq_extra = null; /* intensidades y tiempos distintos de los del laboratorio */
    t.evidencia = 'La bibliografía consultada la describe sobre todo desde la experiencia clínica; no se verificaron ensayos controlados.';
    mec('12').body = MECANISMO_TRABERT.join('<br><br>');
  }

  G.CONDITIONS = CONDICIONES;

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, MECANISMO_TRABERT: MECANISMO_TRABERT, INDICACIONES_TRABERT: INDICACIONES_TRABERT,
    CONDICIONES: CONDICIONES, AGENTES: ['galvanica'], parametros: parametros, parametrosTrabert: parametrosTrabert, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = GalvanicaConceptos;
