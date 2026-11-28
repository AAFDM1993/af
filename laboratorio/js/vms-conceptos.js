/* VMS: conceptos unificados. Seguridad común con EMS y Kotz (ficha «rusa»). Ver docs/unificacion/vms.md. */
var VmsConceptos = (function () {
  var V = (typeof VmsCore !== 'undefined') ? VmsCore : require('./vms-core.js');
  var M = (typeof EmsConceptos !== 'undefined') ? EmsConceptos : require('./ems-conceptos.js');

  var MECANISMO = [
    '<strong>VMS:</strong> pulsos rectangulares bifásicos simétricos, continuos o en ráfagas, que contraen el músculo inervado a través de su nervio motor. Al ser bifásicos equilibrados no dejan carga neta en el tejido.'
  ];
  var INDICACIONES = [M.COMUN.vientres, M.COMUN.atrofia, M.COMUN.reeducacion];

  function parametros() {
    return [['tonica', 'tónicas'], ['fasica', 'fásicas']].map(function (f) {
      var r = V.FIBER_HZ[f[0]];
      return { mode: 'VMS — fibras ' + f[1], mc: 'c-purple', freq: r[0] + '–' + r[1] + ' Hz', pw: 'Rectangular bifásico simétrico · continuo o en ráfagas', int: 'Alta, según tolerancia', time: 'No definido en la clase', effect: 'Fortalecimiento de los vientres musculares' };
    });
  }

  V.CONDITIONS = M.CONDICIONES;

  /* La ficha «rusa» es compartida: la reescribe KotzConceptos.aplicarAGuia. */
  function aplicarAGuia() {}

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: M.CONDICIONES, parametros: parametros, aplicarAGuia: aplicarAGuia, AGENTES: ['vms'] };
})();
if (typeof module !== 'undefined') module.exports = VmsConceptos;
