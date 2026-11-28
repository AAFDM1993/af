/* Kotz (corriente rusa): conceptos unificados y reescritura de la ficha compartida «rusa» (Kotz, EMS y VMS).
   Cifras: módulos del laboratorio (clase). Conceptos y seguridad: bibliografía (ver docs/unificacion/kotz.md). */
var KotzConceptos = (function () {
  var Z = (typeof KotzCore !== 'undefined') ? KotzCore : require('./kotz-core.js');
  var M = (typeof EmsConceptos !== 'undefined') ? EmsConceptos : require('./ems-conceptos.js');
  var V = (typeof VmsConceptos !== 'undefined') ? VmsConceptos : require('./vms-conceptos.js');

  var MECANISMO = [
    '<strong>Corriente de Kotz (rusa):</strong> alterna de media frecuencia, con portadora de ' + Z.CARRIER_HZ + ' Hz emitida en ráfagas; las ráfagas excitan el nervio motor y su frecuencia define la respuesta del músculo.',
    '<strong>Tolerancia y profundidad:</strong> se atribuye a la portadora menor resistencia de la piel, más comodidad y mayor penetración; la ventaja frente a la corriente pulsada bifásica no se ha confirmado.'
  ];
  var INDICACIONES = [M.COMUN.fuerza, M.COMUN.atrofia, M.COMUN.deporte];

  function parametros() {
    return [['tonica', 'tónicas'], ['fasica', 'fásicas']].map(function (f) {
      return { mode: 'Kotz — fibras ' + f[1], mc: 'c-purple', freq: Z.CARRIER_HZ + ' Hz portadora · ráfagas ' + Z.burstHzFor(f[0]) + ' Hz', pw: 'Ciclo ráfaga/reposo no definido en la clase', int: 'Motora, según tolerancia y con vigilancia', time: 'No definido en la clase', effect: 'Fortalecimiento muscular' };
    });
  }

  /* Única función que reescribe la ficha compartida «rusa» y el mecanismo 5. */
  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'rusa'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '5'; })[0];
    var texto = MECANISMO.concat(M.MECANISMO, V.MECANISMO).join('<br><br>');
    function lista(nivel) {
      return M.CONDICIONES.filter(function (x) { return x.nivel === nivel; })
        .map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; ');
    }
    f.name = 'Corrientes rusas (Kotz), EMS y VMS';
    f.sub = 'Electroestimulación neuromuscular';
    f.mecanismo = texto;
    f.indicaciones = M.INDICACIONES;
    f.params = parametros().concat(M.parametros(), V.parametros());
    f.contra = '<strong>Contraindicado:</strong> ' + lista('contra') + '. <strong>Precaución:</strong> ' + lista('precaucion') + '.';
    f.freq_extra = null;
    f.evidencia = M.EVIDENCIA;
    m.name = 'Corrientes rusas, EMS y VMS — Estimulación neuromuscular';
    m.body = texto;
  }

  Z.CONDITIONS = M.CONDICIONES;

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: M.CONDICIONES, parametros: parametros, aplicarAGuia: aplicarAGuia, AGENTES: ['kotz'] };
})();
if (typeof module !== 'undefined') module.exports = KotzConceptos;
