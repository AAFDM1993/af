/* Magnetoterapia: conceptos unificados. Una sola fuente para la ficha de la guía y el módulo del laboratorio.
   Cifras: módulo del laboratorio (clase). Conceptos y seguridad: bibliografía (ver docs/unificacion/magneto.md). */
var MagnetoConceptos = (function () {
  var M = (typeof MagnetoCore !== 'undefined') ? MagnetoCore : require('./magneto-core.js');

  var MECANISMO = [
    '<strong>Acción física:</strong> el campo magnético variable de baja frecuencia induce corrientes muy débiles dentro y fuera de las células, actúa sobre las partículas con carga y genera un efecto piezoeléctrico en hueso y colágeno.',
    '<strong>Célula:</strong> moviliza iones como sodio, potasio y calcio, ayuda a normalizar el potencial de membrana alterado (menos edema celular) y estimula el metabolismo y la síntesis de proteínas.',
    '<strong>Tejidos:</strong> relajación muscular, vasodilatación sin calor, mayor presión parcial de oxígeno, estímulo del hueso y del colágeno, analgesia discreta que tarda en aparecer pero se mantiene, y relajación general.'
  ];

  var INDICACIONES = [
    { tit: 'Trastornos de la osificación', det: 'Retardo de consolidación, seudoartrosis, osteoporosis, síndrome de Sudeck.' },
    { tit: 'Traumatología y deporte', det: 'Contusiones, esguinces, luxaciones, contracturas, tendinitis, epicondilitis.' },
    { tit: 'Reumatología', det: 'Procesos reumáticos: artropatías agudas y degenerativas, bursitis.' },
    { tit: 'Circulación y piel', det: 'Patología vascular periférica, úlceras, heridas y quemaduras.' },
    { tit: 'Dolor y neurología', det: 'Neuralgias, lumbalgia, ciática, cefaleas.' },
    { tit: 'Otras', det: 'Cirugía, asma y cuadros derivados del estrés.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('marcapasos', 'Marcapasos y otros dispositivos electrónicos implantados', 'contra', 'el campo puede interferir con el dispositivo'),
    C('embarazo', 'Embarazo', 'contra', 'contraindicación de la clase'),
    C('viral', 'Enfermedad viral', 'contra', 'riesgo de diseminación'),
    C('micosis', 'Micosis', 'contra', 'riesgo de diseminación'),
    C('tuberculosis', 'Tuberculosis activa', 'contra', 'contraindicación de la ficha'),
    C('hipotension', 'Hipotensión', 'contra', 'la vasodilatación puede provocar una lipotimia'),
    C('hemorragia', 'Hemorragia, herida hemorrágica o tendencia a sangrar', 'contra', 'la vasodilatación puede aumentar el sangrado'),
    C('tumor', 'Tumores', 'contra', 'contraindicación de la clase'),
    C('anemia', 'Anemia severa', 'contra', 'no responde a la mayor demanda de oxígeno'),
    C('menstruacion', 'Menstruación', 'contra', 'la bibliografía indica no aplicar: puede aumentar el sangrado'),
    C('implante', 'Placas o implantes metálicos', 'precaucion', 'contraindicación relativa: evalúe, limite la intensidad y vigile calor o vibración'),
    C('objetos', 'Objetos metálicos personales o audífonos', 'precaucion', 'retírelos antes de aplicar'),
    C('flebitis', 'Flebitis (onda rectangular)', 'precaucion', 'vigile la zona'),
    C('comida', 'Aplicación abdominal después de comer', 'precaucion', 'espere 60 a 90 minutos'),
    C('corticoides', 'Tratamiento con corticoides', 'precaucion', 'la bibliografía advierte que puede requerir ajustar la dosis: coordine con el médico')
  ];

  var EVIDENCIA = 'Los textos revisados describen estos efectos y aplicaciones; no se comprobó la calidad de ensayos clínicos que los respalden.';

  function lista(c) { return c.map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; '); }
  var CONTRA_HTML = '<strong>Contraindicado:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'contra'; })) +
    '. <strong>Precaución:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'precaucion'; })) + '.';
  function may(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  function parametros() {
    var SES = { 'diarias': 'diarias', '2-dia': '2 al día', '3-sem': '3 por semana' };
    return ['ataque', 'analgesico'].map(function (k) {
      var p = M.PROFILES[k];
      return { mode: p.nombre, mc: 'c-coral', freq: may(p.hz), pw: 'Pulsado', int: p.gauss[0] + '–' + p.gauss[1] + ' G',
        time: p.minutes[0] + '–' + p.minutes[1] + ' min · ' + p.sesiones + ' · ' + p.serie, effect: may(p.efecto) };
    }).concat(M.PATHOLOGIES.map(function (p) {
      return { mode: p.nombre, mc: 'c-gray', freq: M.frequencyText(p.id), pw: 'Pulsado', int: p.maxDevice ? 'Máximo del equipo' : p.gauss[0] + '–' + p.gauss[1] + ' G',
        time: (p.minutes === null ? 'Tiempo variable' : p.minutes + ' min') + ' · ' + SES[p.sesiones], effect: 'Tabla de la clase; polo ' + p.polo };
    }));
  }

  /* Reescribe la ficha y el mecanismo de la guía con estos mismos datos. */
  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'mag'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '6'; })[0];
    f.sub = 'Campo magnético pulsado de baja frecuencia (1–100 Hz)';
    f.tags = [{ l: 'Regeneración ósea', c: 'c-amber' }, { l: 'Antiinflamatorio', c: 'c-coral' }, { l: 'Sin calor', c: 'c-gray' }];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = CONTRA_HTML;
    f.evidencia = EVIDENCIA;
    f.freq_extra = null;
    m.name = 'Magnetoterapia — Corrientes inducidas por el campo';
    m.body = MECANISMO.join('<br><br>');
  }

  M.CONDITIONS = CONDICIONES; /* el módulo usa esta misma lista */

  return { AGENTES: ['magneto'], MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = MagnetoConceptos;
