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

  /* Esquema de los tres mecanismos (SVG en texto, sin ids para poder repetirse en la página). */
  function esquemaMecanismos() {
    var INK = '#141B33', AZUL = '#2F6FD0', ROJO = '#C4321C', VIO = '#5B3A8C';
    function t(x, y, s, fs, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (fs || 14) + '" fill="' + INK + '"' + (extra || '') + '>' + s + '</text>'; }
    function linea(d, col, w, dash) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
    /* ion con flecha de doble punta: va y viene con el campo */
    function ion(x, y, signo) {
      return linea('M' + (x - 30) + ' ' + y + ' H' + (x + 30) + ' M' + (x - 24) + ' ' + (y - 5) + ' L' + (x - 30) + ' ' + y + ' l6 5 M' + (x + 24) + ' ' + (y - 5) + ' L' + (x + 30) + ' ' + y + ' l-6 5', INK, 1.6) +
        '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + (signo === '+' ? ROJO : AZUL) + '"/>' +
        '<text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-size="19" font-weight="bold" fill="#fff">' + signo + '</text>';
    }
    function choque(x, y) { return linea('M' + (x - 8) + ' ' + (y - 8) + ' l16 16 M' + (x + 8) + ' ' + (y - 8) + ' l-16 16 M' + x + ' ' + (y - 11) + ' v22 M' + (x - 11) + ' ' + y + ' h22', '#D96C00', 2.2); }
    /* dipolo: molécula con un polo + y otro −, girando */
    function dipolo(x, y, giro) {
      return '<g transform="rotate(' + giro + ' ' + x + ' ' + y + ')"><path d="M' + x + ' ' + (y - 13) + ' H' + (x - 15) + ' a13 13 0 0 0 0 26 H' + x + ' Z" fill="' + ROJO + '"/>' +
        '<path d="M' + x + ' ' + (y - 13) + ' H' + (x + 15) + ' a13 13 0 0 1 0 26 H' + x + ' Z" fill="' + AZUL + '"/>' +
        '<text x="' + (x - 14) + '" y="' + (y + 6) + '" text-anchor="middle" font-size="17" font-weight="bold" fill="#fff">+</text>' +
        '<text x="' + (x + 14) + '" y="' + (y + 6) + '" text-anchor="middle" font-size="17" font-weight="bold" fill="#fff">−</text></g>' +
        linea('M' + (x - 25) + ' ' + (y - 17) + ' Q' + x + ' ' + (y - 42) + ' ' + (x + 25) + ' ' + (y - 17) + ' m-10 -2 l10 2 l0 -10', INK, 1.6);
    }
    function panel(titulo, desc, dibujo, pie1, pie2) {
      return '<svg viewBox="0 0 240 270" role="img" aria-label="' + titulo + ': ' + desc + '" style="flex:1 1 200px;max-width:300px;height:auto;background:#fff;border:1px solid #C9CED9;border-radius:10px">' +
        t(120, 24, titulo, 18, ' font-weight="bold"') + dibujo + t(120, 232, pie1) + t(120, 252, pie2, 14, ' font-weight="bold"') + '</svg>';
    }
    var conduccion = ion(62, 70, '+') + ion(172, 102, '−') + ion(76, 142, '−') + ion(166, 180, '+') + choque(122, 70) + choque(113, 112) + choque(118, 164);
    var desplazamiento = dipolo(68, 86, -25) + dipolo(170, 110, 35) + dipolo(80, 174, 50) + dipolo(172, 186, -40);
    var bobina = '';
    [60, 84, 108, 132, 156].forEach(function (x) { bobina += '<ellipse cx="' + (x + 12) + '" cy="56" rx="12" ry="17" fill="none" stroke="#8A4B12" stroke-width="3"/>'; });
    var campo = '';
    [84, 120, 156].forEach(function (x) { campo += linea('M' + x + ' 78 V128', VIO, 2, '5 5') + linea('M' + (x - 5) + ' 121 l5 8 l5 -8', VIO, 2); });
    var induccion = bobina + campo + '<rect x="16" y="130" width="208" height="82" rx="8" fill="#F3D3C6"/>' + t(196, 108, 'campo', 13, ' fill-opacity="0.85"') +
      '<ellipse cx="120" cy="171" rx="78" ry="26" fill="none" stroke="' + ROJO + '" stroke-width="3" stroke-dasharray="14 6"/>' +
      '<path d="M130 197 l-14 -7 v14 z M110 145 l14 -7 v14 z" fill="' + ROJO + '"/>' + t(120, 176, 'corriente', 14);
    return '<div class="af-mecanismos" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:12px">' +
      panel('Conducción', 'las cargas van y vienen, chocan y ceden energía como calor', conduccion, 'Las cargas se mueven', 'y chocan → calor') +
      panel('Desplazamiento', 'los dipolos rotan y vibran, también en tejidos no conductores', desplazamiento, 'Los dipolos giran', 'y vibran → calor') +
      panel('Inducción', 'el campo genera en el tejido corrientes de la misma frecuencia', induccion, 'El campo induce corrientes', 'de la misma frecuencia') +
      '</div>';
  }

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
    f.mecanismo = MECANISMO.map(function (t, i) { return i === 1 ? t + esquemaMecanismos() : t; }).join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = contraHtml();
    f.evidencia = EVIDENCIA;
  }

  return { AGENTES: ['alta-frecuencia'], MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = AltaFrecuenciaConceptos;
