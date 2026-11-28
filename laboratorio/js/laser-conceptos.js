/* Láser: conceptos unificados. Una sola fuente para la ficha de la guía y el módulo del laboratorio.
   Cifras: módulo del laboratorio (clase). Conceptos y seguridad: bibliografía (ver docs/unificacion/laser.md). */
var LaserConceptos = (function () {
  var L = (typeof LaserCore !== 'undefined') ? LaserCore : require('./laser-core.js');

  var MECANISMO = [
    '<strong>Fotobiomodulación:</strong> los fotones son absorbidos por cromóforos de la célula, en especial la citocromo c oxidasa de la mitocondria. Aumenta la producción de ATP y ARN y cambian la actividad de la membrana y el manejo del calcio. A estas dosis el efecto no depende del calor.',
    '<strong>Efectos en el tejido:</strong> favorece la síntesis de colágeno y la proliferación de las células reparadoras, modula los mediadores de la inflamación, favorece la vasodilatación de la microcirculación y puede modificar la conducción y la regeneración nerviosa.',
    '<strong>Dosis y respuesta:</strong> la respuesta es bifásica (Arndt-Schulz): muy poca luz no estimula, la dosis adecuada estimula y el exceso puede inhibir. La penetración depende de la longitud de onda y la luz disminuye al avanzar por el tejido.'
  ];

  var INDICACIONES = [
    { tit: 'Cicatrización de heridas y otras partes blandas', det: 'Hay muchos estudios favorables, pero de calidad desigual.' },
    { tit: 'Tendones, ligamentos y hueso', det: 'Tendinopatías; en fracturas los datos provienen sobre todo de animales.' },
    { tit: 'Artritis y artrosis', det: 'Alivio del dolor a corto plazo; en artrosis los resultados son contradictorios.' },
    { tit: 'Dolor musculoesquelético', det: 'Epicondilitis, lumbalgia y cervicalgia crónicas, hombro doloroso, puntos gatillo, trastornos temporomandibulares.' },
    { tit: 'Dolor neuropático y compresión nerviosa', det: 'Síndrome del túnel carpiano, neuropatía diabética, neuralgia posherpética.' },
    { tit: 'Linfedema posmastectomía', det: 'Solo con indicación médica y descartando cáncer en la zona.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('ojos', 'Irradiación de los ojos', 'contra', 'daño de la retina; gafas específicas para paciente y terapeuta'),
    C('neoplasia', 'Tumor maligno confirmado o sospechado', 'contra', 'puede acelerar su crecimiento o diseminación'),
    C('radioterapia', 'Zona irradiada con radioterapia en los últimos 4 a 6 meses', 'contra', 'tejido más sensible a las quemaduras y al cáncer'),
    C('hemorragia', 'Zona con hemorragia activa', 'contra', 'la vasodilatación puede aumentar el sangrado'),
    C('glandulas', 'Tiroides y otras glándulas endocrinas (incluido hipertiroidismo)', 'contra', 'puede alterar las hormonas'),
    C('embarazo', 'Embarazo (abdomen y zona lumbar)', 'contra', 'se desconocen los efectos sobre el feto'),
    C('anestesia', 'Sensibilidad térmica alterada en la zona', 'contra', 'no percibe el calentamiento del aplicador'),
    C('cognitivo', 'Confusión o deterioro mental que impide responder', 'contra', 'no puede avisar de molestias'),
    C('fotosensibilidad', 'Fotosensibilidad o medicamentos fotosensibilizantes', 'contra', 'posible reacción de la piel; un libro limita el problema a la luz ultravioleta'),
    C('tatuajes', 'Tatuajes densos en la zona', 'contra', 'el pigmento absorbe la luz y se calienta'),
    C('hematoma', 'Hematoma reciente', 'precaucion', 'descarte sangrado activo antes de aplicar'),
    C('marcapasos', 'Marcapasos', 'precaucion', 'contraindicación relativa en la bibliografía'),
    C('infeccion', 'Procesos infecciosos agudos', 'precaucion', 'contraindicación relativa'),
    C('cardiopatia', 'Cardiopatía descompensada', 'precaucion', 'contraindicación relativa'),
    C('epilepsia', 'Epilepsia', 'precaucion', 'contraindicación relativa'),
    C('epifisis', 'Placas epifisarias abiertas', 'precaucion', 'se recomienda no irradiarlas: efecto desconocido sobre el crecimiento')
  ];

  var EVIDENCIA = 'La bibliografía recoge resultados favorables en reparación de tejidos y en dolor, pero muchos estudios son de baja calidad, usan parámetros distintos o los describen mal, y faltan guías claras de dosis.';

  function lista(c) { return c.map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; '); }
  var CONTRA_HTML = '<strong>Contraindicado:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'contra'; })) +
    '. <strong>Precaución:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'precaucion'; })) + '.';

  function parametros() {
    var nm = L.DEVICE.defaultNm, p = L.DEVICE.powerMW;
    return Object.keys(L.CLASS_DOSE).map(function (k) {
      var r = L.CLASS_DOSE[k];
      return { mode: L.GOAL_NAMES[k], mc: 'c-pink', freq: nm + ' nm', pw: 'Continuo o pulsado', int: r[0] + '–' + r[1] + ' J/cm²',
        time: L.formatDuration(L.treatmentTimeS(r[0], 1, p)) + ' a ' + L.formatDuration(L.treatmentTimeS(r[1], 1, p)) + ' por cm² (continuo, ' + p + ' mW)',
        effect: 'Rango de la clase para el objetivo ' + L.GOAL_NAMES[k].toLowerCase() };
    });
  }
  function frecuencias() {
    var uso = { dolor: 'Alivio del dolor', regeneracion: 'Reparación de tejidos', inflamacion: 'Procesos inflamatorios' };
    return L.FREQ_BANDS.map(function (b) {
      var hasta = b.efecto === 'inflamacion' ? ' a ' + b.max : ' a menos de ' + b.max;
      return { val: b.min + hasta + ' Hz', mc: 'c-pink', fibra: b.nombre, desc: 'Asociación de la clase; criterio orientativo con evidencia limitada.', uso: uso[b.efecto] };
    });
  }

  /* Reescribe la ficha y el mecanismo de la guía con estos mismos datos. */
  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'laser'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '4'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.freq_extra_intro = 'En pulsado, la potencia media es la pico por el ciclo de trabajo, así que para la misma dosis el tiempo se alarga. Que una frecuencia concreta elija un efecto no está demostrado. Por debajo de 500 Hz la clase no asigna efecto.';
    f.freq_extra = frecuencias();
    f.contra = CONTRA_HTML;
    f.evidencia = EVIDENCIA;
    m.body = MECANISMO.join('<br><br>');
  }

  L.CONDITIONS = CONDICIONES; /* el módulo usa esta misma lista */

  return { AGENTES: ['laser'], MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, frecuencias: frecuencias, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = LaserConceptos;
