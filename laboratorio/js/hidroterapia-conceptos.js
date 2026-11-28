/* Hidroterapia: conceptos unificados para la ficha «hidro» y el módulo del laboratorio.
   Cifras: laboratorio (clase). Conceptos y seguridad: bibliografía (docs/unificacion/hidroterapia.md). */
var HidroterapiaConceptos = (function () {
  var T = (typeof HidroCore !== 'undefined') ? HidroCore : require('./hidroterapia-core.js');

  var MECANISMO = [
    '<strong>Flotabilidad:</strong> el empuje (principio de Arquímedes) descarga articulaciones y músculos; con un 75 % de inmersión la carga sobre los miembros inferiores baja en torno al 75 %.',
    '<strong>Presión hidrostática:</strong> aumenta con la profundidad, favorece el retorno venoso y ayuda con el edema; también aumenta el trabajo cardíaco y respiratorio.',
    '<strong>Resistencia:</strong> crece con la velocidad del movimiento y permite fortalecer; si el flujo acompaña el gesto, lo asiste.',
    '<strong>Temperatura:</strong> el agua transfiere calor por conducción y, en movimiento, por convección. El agua caliente o fría añade los efectos del calor o del frío superficial.'
  ];

  var INDICACIONES = [
    { tit: 'Esguince o distensión', det: 'Whirlpool frío para modular dolor e inflamación.' },
    { tit: 'Facilitación del movimiento y ejercicio en estado subagudo o crónico', det: 'Whirlpool caliente o piscina.' },
    { tit: 'Estiramiento de contracturas', det: 'Whirlpool caliente.' },
    { tit: 'Espasticidad, hemiplejía y lesión medular', det: 'Tanque de Hubbard.' },
    { tit: 'Politraumatizados', det: 'Tanque de Hubbard.' },
    { tit: 'Artritis reumatoide en remisión y osteoartrosis', det: 'Sauna o piscina; el ejercicio acuático descarga las articulaciones de carga.' },
    { tit: 'Fibromialgia, estrés y osteoporosis general', det: 'Sauna.' },
    { tit: 'Estado febril o ansiedad', det: 'Abluciones (clase). La fiebre contraindica la inmersión y el calor.' },
    { tit: 'Limpieza de heridas', det: 'Preferir agua sin inmersión; ya no se recomienda sumergir heridas.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var NUEVAS = [
    C('fiebre-infeccion', 'Fiebre, infección sistémica o proceso infeccioso agudo', 'contra', 'el cuadro empeora (las abluciones de la clase quedan por decidir)'),
    C('tuberculosis', 'Tuberculosis', 'contra', 'contraindicación bibliográfica'),
    C('descompensacion', 'Enfermedad metabólica, endocrina, renal o hepática descompensada o grave', 'contra', 'no tolera la carga térmica'),
    C('terminal', 'Enfermedad terminal o debilidad importante', 'contra', 'mala tolerancia'),
    C('urogenital', 'Inflamación urogenital', 'contra', 'contraindicación bibliográfica'),
    C('heridas', 'Heridas abiertas, incisiones no selladas o maceración alrededor de una herida', 'contra', 'infección y maceración (inmersión)'),
    C('micosis', 'Micosis, dermatosis aguda o transmisible y estados alérgicos agudos', 'contra', 'contagio y empeoramiento'),
    C('incontinencia', 'Incontinencia urinaria o fecal no controlada', 'contra', 'contamina el agua'),
    C('fobia', 'Fobia o miedo intenso al agua', 'contra', 'una fuente lo trata como precaución'),
    C('hipertension', 'Hipertensión arterial grave o mal controlada', 'contra', 'la inmersión y la temperatura alteran la presión'),
    C('coronaria', 'Insuficiencia coronaria o cardíaca e inestabilidad cardíaca', 'contra', 'la inmersión aumenta el trabajo cardíaco'),
    C('respiratoria-inestable', 'Alteración pulmonar grave o inestable (capacidad vital menor de 1 500 ml)', 'contra', 'la presión hidrostática dificulta la respiración'),
    C('cognitivo', 'Confusión o deterioro cognitivo', 'contra', 'riesgo de ahogamiento y quemadura'),
    C('suicidio', 'Riesgo suicida (inmersión de cuerpo completo)', 'contra', 'riesgo de ahogamiento'),
    C('cloro', 'Alergia al cloro u otros desinfectantes', 'contra', 'reacción al agua tratada'),
    C('traqueostomia', 'Traqueostomía sin protección', 'contra', 'contraindicación de la ficha anterior'),
    C('embarazo-calor', 'Embarazo: inmersión caliente, sauna o baño turco', 'contra', 'la hipertermia materna daña al feto'),
    C('frio', 'Agua fría o contraste con Raynaud, hipersensibilidad al frío, crioglobulinemia o enfermedad de Buerger', 'contra', 'el frío compromete la irrigación'),
    C('contraste-diabetes', 'Baño de contraste con microangiopatía diabética o arteriopatía arteriosclerótica', 'contra', 'los vasos no responden'),
    C('sauna-extra', 'Sauna o baño de vapor: edad avanzada, diabetes, alcoholismo o arterioesclerosis avanzada', 'contra', 'mala adaptación al calor'),
    C('sauna-farmacos', 'Sauna o baño de vapor: diuréticos, anticolinérgicos, antihistamínicos, sedantes, betabloqueantes o estimulantes', 'contra', 'alteran la respuesta al calor'),
    C('alcohol', 'Ingesta reciente de alcohol', 'precaucion', 'no sumerja el cuerpo completo: riesgo de ahogamiento e hipotensión'),
    C('limitacion', 'Fuerza, resistencia, equilibrio o movilidad muy limitados', 'precaucion', 'asegure que la cabeza quede fuera del agua'),
    C('farmacos', 'Fármacos que alteran la respuesta cardiovascular', 'precaucion', 'acuerde límites con el médico'),
    C('esclerosis', 'Esclerosis múltiple', 'precaucion', 'evite agua por encima de 31 °C: fatiga y debilidad'),
    C('termorregulacion', 'Regulación térmica deficiente', 'precaucion', 'riesgo de choque térmico'),
    C('injertos', 'Injertos cutáneos recientes', 'precaucion', 'poca presión y temperatura neutra o suave')
  ];
  var CONDICIONES = T.CONDITIONS.concat(NUEVAS);

  function rango(a, b) { return a === b ? String(a) : a + '–' + b; }
  /* Cifras que la clase no da y la ficha ya tenía: se conservan marcadas. */
  var FUERA = { piscina: { time: '20–45 min, 2–3 veces por semana (la clase no da el tiempo)' },
    'whirlpool-frio': { freq: '10–15 °C (la clase no la da)', time: '5–10 min (la clase no lo da)' } };
  function parametros() {
    return T.MODALITIES.map(function (m) {
      var x = FUERA[m.id] || {};
      return { mode: m.nombre, mc: m.id === 'whirlpool-frio' ? 'c-purple' : 'c-blue',
        freq: m.tempMinC !== null ? rango(m.tempMinC, m.tempMaxC) + ' °C' : (x.freq || 'La clase no da temperatura'), pw: '',
        int: m.alcance === 'total' ? 'Aplicación total' : 'Aplicación parcial',
        time: m.minutos ? rango(m.minutos[0], m.minutos[1]) + ' min' : (x.time || 'La clase no da tiempo'), effect: m.nota };
    });
  }

  function lista(nivel) { return CONDICIONES.filter(function (x) { return x.nivel === nivel; }).map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; '); }

  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'hidro'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '16'; })[0];
    f.sub = 'Aplicación terapéutica del agua — piscina, tanque de Hubbard, remolino, sauna y baños';
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = '<strong>Contraindicado:</strong> ' + lista('contra') + '. <strong>Precaución:</strong> ' + lista('precaucion') + '.';
    f.freq_extra = null; /* repetía temperaturas con otros valores */
    f.evidencia = 'El ejercicio en el agua se recomienda para los síntomas de la artrosis de articulaciones de carga y mejora la fuerza de forma similar, no superior, al ejercicio en seco.';
    m.body = MECANISMO.join('<br><br>');
  }

  T.CONDITIONS = CONDICIONES; /* el módulo usa esta misma lista; T.INDICATIONS se conserva porque evalúa la modalidad */

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, aplicarAGuia: aplicarAGuia, AGENTES: ['hidroterapia'] };
})();
if (typeof module !== 'undefined') module.exports = HidroterapiaConceptos;
