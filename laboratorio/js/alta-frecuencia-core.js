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

  return { CONDITIONS: CONDITIONS, condicionesDe: condicionesDe, sesion: sesion, CAPAS: CAPAS, calor: calor };
})();
if (typeof module !== 'undefined') module.exports = AFCore;
