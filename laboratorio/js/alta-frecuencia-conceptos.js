/* Alta frecuencia: conceptos unificados (ficha y laboratorio). Cifras y seguridad: núcleo (docs/unificacion/alta-frecuencia.md). */
var AltaFrecuenciaConceptos = (function () {
  var T = (typeof AFCore !== 'undefined') ? AFCore : require('./alta-frecuencia-core.js');

  var MECANISMO = [
    '<strong>Corrientes de más de 100 000 Hz:</strong> no tienen efecto electrolítico ni excitan nervios o músculos; su efecto principal es convertir la energía en calor dentro del tejido.',
    '<strong>Tres mecanismos:</strong> conducción (las cargas en movimiento chocan y ceden energía), desplazamiento (los dipolos rotan y vibran, también en tejidos no conductores) e inducción (el campo genera corrientes de la misma frecuencia).',
    '<strong>Onda corta:</strong> con el método capacitivo el paciente queda entre dos placas y se calientan más la piel y la grasa. Con el método inductivo se calienta más lo que mejor conduce, como el músculo y los tejidos ricos en agua.',
    '<strong>Microondas:</strong> haz que se absorbe sobre todo en tejidos con agua; calienta piel y músculo y penetra menos que la onda corta. A 915 MHz llega más hondo que a 2450 MHz.',
    '<strong>Tecarterapia:</strong> el electrodo capacitivo concentra la energía en tejidos blandos con mucha agua; el resistivo, en tendón, ligamento, cápsula y hueso.',
    '<strong>Modo pulsado de baja potencia:</strong> el calor se disipa entre pulsos; se usa para dolor, edema y cicatrización con poco o ningún calentamiento.'
  ];

  var INDICACIONES = [
    { tit: 'Afecciones reumáticas y articulares', det: 'Artrosis y rigidez articular, fuera del brote agudo.' },
    { tit: 'Lesiones de partes blandas', det: 'Tendinitis, esguinces, contracturas y desgarros, con la dosis propia de la fase.' },
    { tit: 'Neuralgias, neuritis y ciáticas', det: 'Con dosis suaves.' },
    { tit: 'Bronquitis subaguda o crónica', det: 'Onda corta. No en fase aguda.' },
    { tit: 'Procesos inflamatorios crónicos genitourinarios', det: 'Onda corta.' },
    { tit: 'Forúnculos y problemas dermatológicos', det: 'Fuera de la fase aguda.' },
    { tit: 'Hematomas y contusiones', det: 'Solo pasada la fase hemorrágica.' },
    { tit: 'Espasmos y trastornos circulatorios', det: 'Sin isquemia ni trombosis.' },
    { tit: 'Artritis temporomandibular', det: 'Con aplicadores pequeños y lejos de los ojos.' },
    { tit: 'Otitis media crónica', det: 'Nunca en fase aguda.' },
    { tit: 'Tecarterapia deportiva y musculoesquelética', det: 'En agudo, en atermia; en crónico, con efecto térmico.' }
  ];

  var CONDICIONES = T.CONDITIONS;

  var FASES = [['agudo', 'aguda'], ['subagudo', 'subaguda'], ['cronico', 'crónica']];
  var ROMANOS = ['', 'I', 'II', 'III', 'IV'];
  function rango(a, f) { return a[0] === a[1] ? f(a[0]) : f(a[0]) + '–' + f(a[1]); }
  function txt(v) { return String(v); }

  function parametros() {
    var agentes = [
      { id: 'ondacorta', nombre: 'Onda corta', mc: 'c-coral', freq: '27,12 MHz', pw: 'Capacitiva o inductiva' },
      { id: 'microondas', nombre: 'Microondas', mc: 'c-amber', freq: '915 o 2450 MHz', pw: 'Distancia 5–10 cm' },
      { id: 'tecar', nombre: 'Tecarterapia', mc: 'c-purple', freq: '300–500 kHz profundo · 600–900 intermedio · 1000–1200 kHz superficial', pw: 'Capacitiva o resistiva' }
    ];
    var filas = [];
    agentes.forEach(function (a) {
      FASES.forEach(function (f) {
        var r = T.rangoDe(a.id, f[0]);
        var int = r.dosis ? 'Dosis ' + rango(r.dosis, function (d) { return ROMANOS[d]; }) : rango(r.potenciaW, txt) + ' W';
        if (r.sensacion05) int += ' · sensación ' + rango(r.sensacion05, txt) + ' de 5';
        filas.push({ mode: a.nombre + ' · fase ' + f[1], mc: a.mc, freq: a.freq, pw: a.pw, int: int,
          time: rango(r.minutos, txt) + ' min' + (a.id === 'tecar' ? ' (menos de 20 en áreas reducidas)' : ''),
          effect: f[0] === 'agudo' ? 'Dosis mínima: dolor y edema' : (f[0] === 'subagudo' ? 'Calor suave a moderado' : 'Calor: dolor, rigidez y extensibilidad') });
      });
    });
    filas.splice(3, 0, { mode: 'Onda corta pulsada', mc: 'c-coral', freq: '27,12 MHz', pw: 'Pulsada', int: 'Potencia media 60–80 W',
      time: '15–20 min', effect: 'Menos calor; en fase aguda solo en dosis I' });
    return filas;
  }

  function minus(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function lista(f) { return CONDICIONES.filter(f).map(function (c) { return minus(c.label); }).join('; '); }
  function contraHtml() {
    function solo(agente) { return function (c) { return c.nivel === 'contra' && c.agentes.length === 1 && c.agentes[0] === agente; }; }
    return '<strong>Contraindicado en los tres agentes:</strong> ' + lista(function (c) { return c.nivel === 'contra' && c.agentes.length === 3; }) + '.' +
      ' <strong>Además en onda corta:</strong> ' + lista(solo('ondacorta')) + '.' +
      ' <strong>Además en microondas:</strong> ' + lista(solo('microondas')) + '.' +
      ' <strong>Precaución:</strong> ' + lista(function (c) { return c.nivel === 'precaucion'; }) + '.';
  }

  var EVIDENCIA = 'La diatermia de nivel térmico ha mostrado menos dolor y mejor rendimiento muscular en artrosis de rodilla; calentar antes de estirar gana amplitud a corto plazo. La onda corta de baja potencia tiene apoyo como complemento en dolor y edema.';

  function aplicarAGuia(fichas) {
    var f = fichas.filter(function (x) { return x && x.id === 'altaf'; })[0];
    if (!f) { f = { id: 'altaf' }; fichas.push(f); }
    f.icon = '≋'; f.color = 'c-coral';
    f.name = 'Alta frecuencia';
    f.sub = 'Onda corta, microondas y tecarterapia — calor profundo';
    f.tags = [{ l: 'Calor profundo', c: 'c-coral' }, { l: 'Dolor', c: 'c-amber' }, { l: 'Extensibilidad', c: 'c-purple' }];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = contraHtml();
    f.evidencia = EVIDENCIA;
  }

  return { AGENTES: ['alta-frecuencia'], MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = AltaFrecuenciaConceptos;
