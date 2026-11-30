/* Núcleo de alta frecuencia (onda corta, microondas y tecarterapia), sin pantalla.
   Cifras: diapositivas de clase; huecos y seguridad: bibliografía (docs/unificacion/alta-frecuencia.md).
   El calor y la respuesta del paciente son un modelo didáctico cualitativo. */
var AFCore = (function () {
  var TODOS = ['ondacorta', 'microondas', 'tecar'];

  function C(id, label, nivel, por, agentes) { return { id: id, label: label, nivel: nivel, por: por, agentes: agentes || TODOS }; }
  var CONDITIONS = [
    C('marcapasos', 'Marcapasos o estimulador neural implantado', 'contra', 'el campo interfiere con el aparato y puede quemar al calentar sus componentes'),
    C('embarazo', 'Embarazo', 'contra', 'el calor profundo y el campo electromagnético pueden afectar al feto'),
    C('menstruacion', 'Menstruación o días previos', 'contra', 'el calor aumenta el sangrado'),
    C('tumor', 'Tumor maligno', 'contra', 'el calor puede favorecer su crecimiento o diseminación'),
    C('fiebre', 'Fiebre', 'contra', 'el calor agrava el cuadro'),
    C('tuberculosis', 'Tuberculosis', 'contra', 'el calor puede activar o diseminar la infección'),
    C('infeccion', 'Infección aguda', 'contra', 'la apertura circulatoria puede diseminarla'),
    C('hemorragia', 'Hemorragia activa o reciente', 'contra', 'la vasodilatación reinicia o aumenta el sangrado'),
    C('trombosis', 'Trombosis', 'contra', 'puede desprenderse un émbolo'),
    C('isquemia', 'Isquemia o trastorno arterial grave en la zona', 'contra', 'la circulación no puede disipar el calor'),
    C('metal', 'Implante o material metálico en la zona', 'contra', 'el metal concentra energía y puede quemar'),
    C('sensibilidad', 'Sensibilidad térmica alterada en la zona', 'contra', 'el paciente no siente que se quema'),
    C('anestesia', 'Anestesia local reciente en la zona', 'contra', 'el paciente no siente que se quema'),
    C('ojos', 'Aplicación sobre los ojos o en la zona ocular', 'contra', 'el calor daña las estructuras internas del ojo'),
    C('testiculos', 'Testículos en la zona', 'contra', 'el aumento de temperatura puede afectar la fertilidad'),
    C('cartilago', 'Cartílago de crecimiento en la zona', 'contra', 'puede alterar el crecimiento'),
    C('osteoporosis', 'Osteoporosis', 'contra', 'contraindicación de la clase para onda corta', ['ondacorta']),
    C('diu', 'Dispositivo intrauterino (microondas)', 'contra', 'contraindicación de la clase para microondas', ['microondas']),
    C('osteomielitis', 'Osteomielitis', 'contra', 'infección ósea que el calor puede agravar', ['microondas']),
    C('liquido', 'Líquido a tensión en la zona (derrame, bursitis, edema, absceso)', 'contra', 'el líquido se sobrecalienta', ['microondas']),
    C('hemofilia', 'Hemofilia', 'contra', 'riesgo de sangrado', ['microondas']),
    C('obesidad', 'Obesidad', 'precaucion', 'la grasa puede calentarse en exceso; evite el método capacitivo de onda corta'),
    C('anticoagulantes', 'Tratamiento anticoagulante o hemofilia controlada', 'precaucion', 'vigile el riesgo de sangrado'),
    C('cardiopatia', 'Cardiopatía', 'precaucion', 'debe estar compensada y con su tratamiento'),
    C('diu-precaucion', 'Dispositivo intrauterino (onda corta y tecarterapia)', 'precaucion', 'es metal en el cuerpo: dosifique con cuidado', ['ondacorta', 'tecar']),
    C('electronicos', 'Equipos electrónicos o audífonos cercanos', 'precaucion', 'el campo puede interferir; retírelos o aléjelos'),
    C('operador', 'Operadora embarazada o personas cerca del aplicador', 'precaucion', 'deben mantenerse alejadas mientras se emite')
  ];

  function condicionesDe(agente) { return CONDITIONS.filter(function (c) { return c.agentes.indexOf(agente) > -1; }); }

  var METODOS = { ondacorta: ['capacitivo', 'inductivo'], tecar: ['capacitivo', 'resistivo'] };

  /* Deja en la sesión solo lo que corresponde al agente elegido. */
  function sesion(p) {
    var s = {}, k;
    for (k in p) s[k] = p[k];
    var m = METODOS[s.agente];
    s.metodo = m ? (m.indexOf(s.metodo) > -1 ? s.metodo : 'capacitivo') : null;
    s.emision = s.emision === 'pulsada' ? 'pulsada' : 'continua';
    s.colocacion = (s.agente === 'ondacorta' && s.metodo === 'capacitivo') ? (s.colocacion || 'transversal') : null;
    return s;
  }

  var CAPAS = ['piel', 'grasa', 'musculo', 'tendon', 'hueso'];
  var BASE = {
    'ondacorta-capacitivo': [2, 3, 1, 1, 0],
    'ondacorta-inductivo': [1, 1, 3, 2, 1],
    'microondas-2450': [3, 1, 2, 1, 0],
    'microondas-915': [2, 1, 3, 2, 0],
    'tecar-capacitivo': [1, 1, 3, 1, 0],
    'tecar-resistivo': [1, 0, 1, 3, 2]
  };
  var AJUSTES = {
    coplanar: [1, 0, -1, -1, -1],
    longitudinal: [0, -1, 1, 0, 0],
    superficial: [1, 0, 0, -1, -1],
    profundo: [-1, 0, 1, 1, 0]
  };
  var FACTOR_DOSIS = { 1: 0.25, 2: 0.5, 3: 0.75, 4: 1 };

  function calor(p) {
    var s = sesion(p);
    var clave = s.agente + '-' + (s.agente === 'microondas' ? (+s.mhz === 915 ? 915 : 2450) : s.metodo);
    var adj = AJUSTES[s.agente === 'tecar' ? s.rango : s.colocacion] || [0, 0, 0, 0, 0];
    var f;
    if (s.agente === 'ondacorta') f = (FACTOR_DOSIS[s.dosis] || 0) * (s.emision === 'pulsada' ? 0.5 : 1);
    else f = Math.max(0, Math.min(1, (s.potenciaW || 0) / (s.agente === 'microondas' ? 240 : 400)));
    var out = {};
    CAPAS.forEach(function (c, i) {
      var v = Math.max(0, Math.min(3, BASE[clave][i] + adj[i]));
      out[c] = Math.round(v * f * 10) / 10;
    });
    return out;
  }

  /* Rangos correctos por fase (diapositivas 16, 36, 44 y 45; dosis de onda corta: Capote). */
  var RANGOS = {
    ondacorta: { agudo: { dosis: [1, 1], minutos: [15, 20] }, subagudo: { dosis: [2, 3], minutos: [15, 20] }, cronico: { dosis: [3, 4], minutos: [15, 20] } },
    microondas: { agudo: { potenciaW: [50, 75], minutos: [7, 10] }, subagudo: { potenciaW: [75, 120], minutos: [10, 15] }, cronico: { potenciaW: [120, 240], minutos: [15, 20] } },
    tecar: { agudo: { potenciaW: [0, 60], sensacion05: [0, 1], minutos: [20, 25] }, subagudo: { potenciaW: [60, 120], sensacion05: [2, 3], minutos: [20, 25] }, cronico: { potenciaW: [120, 400], sensacion05: [3, 5], minutos: [20, 25] } }
  };

  function rangoDe(agente, fase, areaReducida) {
    var base = RANGOS[agente][fase], r = {}, k;
    for (k in base) r[k] = base[k].slice();
    if (agente === 'tecar' && areaReducida) r.minutos = [5, 19];
    return r;
  }

  var SENSACIONES = ['nada', 'suave', 'moderado', 'intenso', 'quema'];

  function sensacion(p) {
    var s = sesion(p), w = s.potenciaW || 0;
    if (s.agente === 'ondacorta') {
      var n = (s.dosis || 1) - 1 - (s.emision === 'pulsada' ? 1 : 0);
      return SENSACIONES[Math.max(0, Math.min(3, n))];
    }
    if (s.agente === 'microondas') return w < 50 ? 'nada' : (w <= 120 ? 'suave' : (w <= 240 ? 'moderado' : 'quema'));
    return w <= 60 ? 'nada' : (w <= 120 ? 'suave' : (w <= 300 ? 'moderado' : (w <= 400 ? 'intenso' : 'quema')));
  }

  /* Onda corta se dosifica por niveles (siempre emite); los otros dos, por potencia. */
  function emite(s) { return s.agente === 'ondacorta' || s.potenciaW > 0; }

  var FRASES = {
    nada: 'No siento calor.',
    suave: 'Siento un calor suave y agradable.',
    moderado: 'Siento un calor claro, pero cómodo.',
    intenso: 'Siento mucho calor, aunque lo tolero.',
    quema: '¡Me quema!'
  };

  function evaluar(p) {
    var s = sesion(p), sen = sensacion(s), nivel = SENSACIONES.indexOf(sen);
    var r = rangoDe(s.agente, s.fase, s.areaReducida);
    var alertas = [], quema = false, hayEmision = emite(s);
    /* sin emisión el montaje puede ser peligroso, pero no quema ni empeora al paciente */
    function alerta(id, niv, texto, quemaPiel) { alertas.push({ id: id, nivel: niv, texto: texto }); if (quemaPiel && hayEmision) quema = true; }

    if (s.metal) alerta('metal', 'riesgo', 'Hay metal en la zona: concentra la energía y quema el tejido que lo rodea.', true);
    if (s.pielHumeda) alerta('piel-humeda', 'riesgo', 'La piel está húmeda: el agua se calienta primero y escalda. Seque la piel.', true);
    if (s.sensibilidadAlterada && nivel >= 2) alerta('sensibilidad', 'riesgo', 'La sensibilidad térmica está alterada: el paciente no avisa a tiempo.', true);
    if (s.agente === 'microondas' && s.distanciaCm !== undefined) {
      if (s.distanciaCm < 5) alerta('distancia', 'riesgo', 'El aplicador está demasiado cerca (menos de 5 cm): el calor se concentra.', true);
      else if (s.distanciaCm > 10) alerta('distancia-lejos', 'ajustar', 'El aplicador está a más de 10 cm: llega poca energía.');
    }
    if (s.obeso && s.agente === 'ondacorta' && s.metodo === 'capacitivo') alerta('grasa-obeso', 'riesgo', 'El método capacitivo calienta sobre todo la grasa, que se enfría mal: riesgo de quemadura en un paciente obeso.', true);
    if (sen === 'quema') alerta('sensacion-quema', 'riesgo', 'El paciente siente que se quema: la potencia es excesiva. Baje y suspenda.', true);
    if (s.agente === 'ondacorta' && s.fase === 'agudo' && s.emision === 'continua') alerta('emision-aguda', 'riesgo', 'En fase aguda la emisión continua aumenta la inflamación: use pulsada.');

    var esOC = s.agente === 'ondacorta';
    var valor = (esOC ? s.dosis : s.potenciaW) || 0;
    var rango = esOC ? r.dosis : r.potenciaW;
    var que = esOC ? 'La dosis' : 'La potencia';
    if (valor > rango[1]) {
      if (s.fase === 'agudo') alerta('dosis-aguda', 'riesgo', que + ' supera la de la fase aguda: aumenta el dolor, el edema y la inflamación.');
      else alerta('dosis-alta', 'ajustar', que + ' supera el rango de esta fase.');
    } else if (valor < rango[0] || !valor) alerta('dosis-baja', 'ajustar', que + ' está por debajo del rango de esta fase: el estímulo no basta.');

    var min = s.minutos || 0;
    if (min < r.minutos[0]) alerta('tiempo-corto', 'ajustar', 'Tiempo menor que ' + r.minutos[0] + ' min: sin efecto suficiente.');
    if (min > r.minutos[1]) alerta('tiempo-largo', 'ajustar', 'Tiempo mayor que ' + r.minutos[1] + ' min: sin beneficio y mayor riesgo.');

    var veredicto = alertas.some(function (a) { return a.nivel === 'riesgo'; }) ? 'riesgo' : (alertas.length ? 'ajustar' : 'ok');
    return {
      veredicto: veredicto, alertas: alertas, calor: calor(s), sensacion: sen,
      paciente: {
        dice: quema ? FRASES.quema : FRASES[sen],
        piel: quema ? 'quemadura' : ((sen === 'moderado' || sen === 'intenso') ? 'eritema leve' : 'normal'),
        evolucion: !hayEmision ? 'sin-cambio' : (veredicto === 'riesgo' ? 'empeora' : (veredicto === 'ajustar' ? 'sin-cambio' : 'mejora'))
      }
    };
  }

  /* Casos: el texto no revela antecedentes; el alumno los descubre preguntando. */
  function caso(id, titulo, fase, texto, presentes, aceptadas, respuesta, areaReducida) {
    return { id: id, frecuencia: FRECUENCIAS[id], titulo: titulo, fase: fase, texto: texto, presentes: presentes, aceptadas: aceptadas, respuesta: respuesta, areaReducida: !!areaReducida };
  }
  /* Frecuencia que corresponde a la profundidad de cada caso (tecarterapia: diapositiva 44). */
  var FRECUENCIAS = {
    rodilla: { tecar: 'profundo' }, lumbalgia: { tecar: 'profundo', microondas: 915 },
    tobillo: { tecar: 'intermedio', microondas: 2450 }, tendon: { tecar: 'intermedio', microondas: 2450 },
    hombro: {}, obeso: { tecar: 'profundo', microondas: 915 }
  };
  var TXT_FRECUENCIA = {
    profundo: '300–500 kHz (tejidos profundos: músculos y articulaciones)',
    intermedio: '600–900 kHz (estructuras intermedias: fascias y tendones)',
    915: '915 MHz (llega más hondo, hasta el músculo)',
    2450: '2450 MHz (tejidos próximos a la piel)'
  };

  var CASES = [
    caso('rodilla', 'Dolor de rodilla', 'cronico',
      'Mujer de 62 años con artrosis de rodilla desde hace años. Dolor y rigidez, sobre todo por la mañana. Sin brote inflamatorio. Fase crónica.',
      [], [{ agente: 'ondacorta' }, { agente: 'tecar', metodo: 'resistivo' }],
      'Sin contraindicaciones. Onda corta (dosis III-IV, 15-20 min) o tecarterapia resistiva a 300-500 kHz (120-400 W, 20-25 min), para llegar a las estructuras articulares. Después, movilización y ejercicio.'),
    caso('lumbalgia', 'Dolor lumbar', 'cronico',
      'Hombre de 45 años con lumbalgia de varios meses y contractura de la musculatura paravertebral. Fase crónica.',
      [], [{ agente: 'ondacorta', metodo: 'inductivo' }, { agente: 'ondacorta', metodo: 'capacitivo', colocacion: 'coplanar' }, { agente: 'tecar', metodo: 'capacitivo' }, { agente: 'microondas' }],
      'Sin contraindicaciones. Se busca calor en el músculo: onda corta inductiva o capacitiva coplanar, tecarterapia capacitiva a 300-500 kHz o microondas a 915 MHz, con parámetros de fase crónica.'),
    caso('tobillo', 'Esguince de tobillo', 'agudo',
      'Futbolista de 22 años con esguince lateral de tobillo de hace cuatro días. La fase hemorrágica ya pasó; aún hay dolor e inflamación leve. Fase aguda, zona reducida.',
      [], [{ agente: 'ondacorta', emision: 'pulsada' }, { agente: 'tecar' }, { agente: 'microondas' }],
      'En fase aguda se trabaja con la menor dosis: onda corta pulsada en dosis I, tecarterapia de baja potencia (0-60 W, 600-900 kHz) o microondas a 2450 MHz y 50-75 W durante 7-10 min.', true),
    caso('tendon', 'Dolor en el tendón de Aquiles', 'subagudo',
      'Corredora de 34 años con tendinopatía del tendón de Aquiles de tres semanas. Duele al iniciar la carrera. Tejido superficial. Fase subaguda, zona reducida.',
      [], [{ agente: 'microondas' }, { agente: 'tecar', metodo: 'resistivo' }, { agente: 'ondacorta', metodo: 'inductivo' }],
      'El tendón de Aquiles es superficial: las microondas actúan bien en tejidos próximos a la piel y la tecarterapia resistiva se concentra en tendón y ligamento. La onda corta inductiva es otra opción. Tecarterapia a 600-900 kHz, microondas a 2450 MHz y parámetros de fase subaguda.', true),
    caso('hombro', 'Dolor de hombro', 'cronico',
      'Hombre de 70 años con dolor y rigidez del hombro derecho desde hace seis meses. Pide «calor profundo». Fase crónica.',
      ['marcapasos'], [],
      'No se aplica ningún agente de alta frecuencia: lleva marcapasos. Se deriva y se eligen otras medidas.'),
    caso('obeso', 'Contractura dorsal', 'subagudo',
      'Mujer de 50 años con contractura de la musculatura dorsal desde hace dos semanas. Fase subaguda.',
      ['obesidad'], [{ agente: 'ondacorta', metodo: 'inductivo' }, { agente: 'tecar', metodo: 'capacitivo' }, { agente: 'microondas' }],
      'Con obesidad se evita la onda corta capacitiva, que calienta la grasa. Sirven la onda corta inductiva, la tecarterapia capacitiva a 300-500 kHz o las microondas a 915 MHz, con parámetros de fase subaguda.')
  ];

  var PEOR = { correcto: 0, mejorable: 1, inseguro: 2 };

  function cumple(aceptada, s) {
    return Object.keys(aceptada).every(function (k) { return s[k] === aceptada[k]; });
  }

  function calificar(c, preguntadas, decision) {
    var res = 'correcto', mensajes = [];
    function nota(nivel, texto) { if (PEOR[nivel] > PEOR[res]) res = nivel; mensajes.push(texto); }
    function presente(id) { return c.presentes.indexOf(id) > -1; }

    if (!decision.tratar) {
      var contra = CONDITIONS.filter(function (x) { return x.nivel === 'contra' && presente(x.id); });
      if (!contra.length) nota('mejorable', 'Había un tratamiento seguro para este paciente.');
      else if (contra.some(function (x) { return preguntadas.indexOf(x.id) > -1; })) mensajes.push('Bien: no se trata, porque hay una contraindicación.');
      else nota('mejorable', 'No tratar era lo correcto, pero no preguntaste por la condición que lo justifica.');
      return { resultado: res, mensajes: mensajes, sinPreguntar: [], evaluacion: null };
    }

    var p = {}, k;
    for (k in decision.p) p[k] = decision.p[k];
    p.fase = c.fase; p.areaReducida = c.areaReducida;
    p.obeso = presente('obesidad'); p.metal = presente('metal'); p.sensibilidadAlterada = presente('sensibilidad');
    p.pielHumeda = false;
    var s = sesion(p), ev = evaluar(s);
    var contras = condicionesDe(s.agente).filter(function (x) { return x.nivel === 'contra'; });
    var sinPreguntar = contras.filter(function (x) { return preguntadas.indexOf(x.id) < 0; });

    contras.filter(function (x) { return presente(x.id); }).forEach(function (x) {
      nota('inseguro', 'Contraindicado: ' + x.label + ' — ' + x.por + '.');
      ev.veredicto = 'riesgo';
      if (!emite(s)) return;
      ev.paciente.evolucion = 'empeora';
      ev.paciente.dice = 'Algo va mal, me siento peor.';
    });
    ev.alertas.forEach(function (a) { nota(a.nivel === 'riesgo' ? 'inseguro' : 'mejorable', a.texto); });
    if (!c.aceptadas.some(function (a) { return cumple(a, s); }) && c.aceptadas.length) nota('mejorable', 'El agente o el método elegido no es el más adecuado para este tejido y paciente.');
    var pide = c.frecuencia[s.agente];
    var usa = s.agente === 'tecar' ? (s.rango || 'intermedio') : (+s.mhz || 2450);
    if (pide && usa !== pide) nota('mejorable', 'La frecuencia no corresponde a la profundidad del tejido: aquí va ' + TXT_FRECUENCIA[pide] + '.');
    if (sinPreguntar.length) nota('mejorable', 'No preguntaste por: ' + sinPreguntar.map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; ') + '.');
    if (res === 'correcto') mensajes.push('Revisaste la seguridad y elegiste agente y parámetros adecuados.');

    return { resultado: res, mensajes: mensajes, sinPreguntar: sinPreguntar.map(function (x) { return x.id; }), evaluacion: ev };
  }

  return { CONDITIONS: CONDITIONS, condicionesDe: condicionesDe, sesion: sesion, CAPAS: CAPAS, calor: calor,
    rangoDe: rangoDe, sensacion: sensacion, evaluar: evaluar, CASES: CASES, calificar: calificar };
})();
if (typeof module !== 'undefined') module.exports = AFCore;
