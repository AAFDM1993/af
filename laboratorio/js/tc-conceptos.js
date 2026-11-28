/* Terapia combinada (ficha sin módulo). Cifras de ultrasonido y TENS: laboratorio (clase).
   Seguridad: suma de la del ultrasonido y la de la corriente (ver docs/unificacion/tc.md). */
var TerapiaCombinadaConceptos = (function () {
  var US = (typeof USCore !== 'undefined') ? USCore : require('./us-core.js');
  var UC = (typeof UltrasonidoConceptos !== 'undefined') ? UltrasonidoConceptos : require('./ultrasonido-conceptos.js');
  var T = (typeof TensCore !== 'undefined') ? TensCore : require('./tens-core.js');
  var TC = (typeof TensConceptos !== 'undefined') ? TensConceptos : require('./tens-conceptos.js');

  var MECANISMO = [
    '<strong>Aplicación simultánea:</strong> el cabezal de ultrasonido actúa a la vez como electrodo activo (habitualmente el cátodo) y un segundo electrodo cierra el circuito cerca de la zona.',
    '<strong>Interacción:</strong> el ultrasonido sensibiliza el tejido y reduce la acomodación a la corriente, por lo que bastan intensidades bajas para localizar puntos dolorosos y puntos gatillo. El objetivo principal es analgésico.',
    '<strong>Efectos de cada agente:</strong> hay que valorar por separado lo que hace cada uno; sus indicaciones, dosis y riesgos se mantienen.'
  ];

  var INDICACIONES = [
    { tit: 'Localización y tratamiento de puntos gatillo', det: 'Uso diagnóstico y terapéutico con intensidades bajas de corriente.' },
    { tit: 'Dolor musculoesquelético y contractura con dolor', det: 'Con TENS o corriente interferencial.' },
    { tit: 'Neuralgias y dolor irradiado', det: 'Mantenga los electrodos en la misma metámera.' }
  ];

  /* Une las listas; si una condición se repite, queda la más restrictiva. */
  function unir() {
    var out = [], pos = {};
    UC.CONDICIONES.concat(TC.CONDICIONES, [
      { id: 'implante-corriente', label: 'Implantes metálicos entre los electrodos o bajo el cabezal', nivel: 'contra', por: 'concentración de energía y riesgo de quemadura' },
      { id: 'aguda-intensa', label: 'Fase aguda inflamatoria intensa', nivel: 'contra', por: 'el ultrasonido continuo y las contracciones pueden agravarla' }
    ]).forEach(function (c) {
      if (pos[c.id] === undefined) { pos[c.id] = out.length; out.push(c); }
      else if (c.nivel === 'contra' && out[pos[c.id]].nivel !== 'contra') out[pos[c.id]] = c;
    });
    return out;
  }
  var CONDICIONES = unir();

  var EVIDENCIA = 'Hay muy pocos estudios publicados sobre esta combinación; uno no encontró beneficio adicional al añadir ultrasonido a electroestimulación, ejercicio y calor en alteraciones de partes blandas del hombro.';

  function lista(c) { return c.map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; '); }
  var CONTRA_HTML = 'Se suman las contraindicaciones del ultrasonido y las de la corriente elegida. <strong>Contraindicado:</strong> ' +
    lista(CONDICIONES.filter(function (x) { return x.nivel === 'contra'; })) +
    '. <strong>Precaución:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'precaucion'; })) + '.';

  function n(v) { return String(v).replace('.', ','); }
  function rango(a) { return a[0] === a[1] ? n(a[0]) : n(a[0]) + '–' + n(a[1]); }
  function parametros() {
    var dosis = 'US según la fase: ' + US.PHASES.map(function (p) { return p.nombre.toLowerCase() + ' ' + rango(p.wcm2); }).join(', ') + ' W/cm²';
    var tiempo = 'Según el ultrasonido: 5–10 min por área';
    var filas = T.MODES.slice(0, 2).map(function (m) {
      var nombre = m.nombre.split(' (')[0];
      return { mode: 'US + TENS ' + nombre.toLowerCase(), mc: 'c-purple', freq: 'US 1 o 3 MHz · TENS ' + rango(m.hz) + ' Hz', pw: 'TENS ' + m.pulseTxt,
        int: dosis + ' · TENS: ' + m.intensidad, time: tiempo, effect: 'Analgesia combinada' };
    });
    filas.push({ mode: 'US + interferencial o diadinámicas', mc: 'c-purple', freq: 'US 1 o 3 MHz · corriente según su módulo', pw: 'Ver el módulo de la corriente',
      int: dosis, time: tiempo, effect: 'Analgesia combinada' });
    filas.push({ mode: 'Exploración de puntos dolorosos', mc: 'c-gray', freq: 'US 1 o 3 MHz · corriente de baja o media frecuencia', pw: 'Cabezal en movimiento',
      int: 'US alrededor de 0,5 W/cm² · corriente baja', time: 'Primeras sesiones', effect: 'Localiza zonas hipersensibles' });
    return filas;
  }

  function aplicarAGuia(fichas) {
    var f = fichas.filter(function (x) { return x && x.id === 'tc'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = CONTRA_HTML;
    f.evidencia = EVIDENCIA;
  }

  return { AGENTES: ['tc'], MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = TerapiaCombinadaConceptos;
