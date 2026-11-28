/* Fototerapia: conceptos unificados para las fichas «ir» y «uv» y el módulo del laboratorio.
   Cifras: laboratorio (clase). Conceptos y seguridad: bibliografía (docs/unificacion/fototerapia.md). */
var FototerapiaConceptos = (function () {
  var T = (typeof FotoCore !== 'undefined') ? FotoCore : require('./fototerapia-core.js');

  var MECANISMO_IR = [
    '<strong>Calor radiante sin contacto:</strong> la radiación infrarroja la absorben sobre todo el agua y las proteínas de la piel y se convierte en calor superficial.',
    '<strong>Efectos:</strong> vasodilatación con eritema transitorio, aumento del flujo y de la sudación, relajación muscular y alivio del dolor; prepara el tejido para la kinesiología.'
  ];
  var MECANISMO_UV = [
    '<strong>Acción no térmica:</strong> la radiación ultravioleta se absorbe en la piel. Produce eritema, pigmentación, engrosamiento de la epidermis y síntesis de vitamina D.',
    '<strong>Efecto terapéutico:</strong> frena la proliferación excesiva de queratinocitos (psoriasis) y la UV-C destruye bacterias. La respuesta varía mucho entre personas: se dosifica con la dosis mínima de eritema (MED), medida con la misma lámpara. La exposición acumulada envejece la piel y es carcinógena.'
  ];

  var INDICACIONES_IR = [
    { tit: 'Patologías musculoesqueléticas subagudas y crónicas', det: 'Espasmos, contracturas y dolor.' },
    { tit: 'Patologías osteoarticulares subagudas y crónicas', det: 'Artrosis y dolor vertebral con contractura.' },
    { tit: 'Procesos reumáticos', det: 'En fase de remisión.' },
    { tit: 'Enfermedad oclusiva arterial periférica', det: 'Indicación de la clase y de una fuente, con calor muy controlado; la lista de seguridad la contraindica (criterio más restrictivo): decisión docente pendiente.' }
  ];
  var INDICACIONES_UV = [
    { tit: 'Psoriasis', det: 'La indicación con mejor respaldo; habitualmente con manejo dermatológico.' },
    { tit: 'Acné quístico y acné vulgar', det: 'Descartar fármacos fotosensibilizantes.' },
    { tit: 'Raquitismo y osteomalacia', det: 'Por la síntesis de vitamina D.' },
    { tit: 'Anemias', det: 'Indicación de la clase.' },
    { tit: 'TBC focalizada (laringe, nariz, huesos y articulaciones)', det: 'Nunca con tuberculosis pulmonar activa.' },
    { tit: 'Úlceras y heridas', det: 'UV-C como complemento en heridas crónicas; resultados limitados y contradictorios.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES_IR = [
    C('cardio', 'Enfermedades cardiovasculares', 'contra', 'no toleran la demanda del calor'),
    C('presion', 'Hipotensión o hipertensión arterial', 'contra', 'el calor modifica la presión'),
    C('fiebre', 'Inflamación aguda y fiebre', 'contra', 'el calor agrava el cuadro'),
    C('hemorragia', 'Hemorragias activas, recientes o riesgo de sangrado', 'contra', 'la vasodilatación favorece el sangrado'),
    C('tbc', 'Tuberculosis activa', 'contra', 'contraindicación de la clase'),
    C('varices', 'Várices', 'contra', 'contraindicación de la clase'),
    C('tromboflebitis', 'Tromboflebitis o trombosis venosa', 'contra', 'puede desprender un trombo'),
    C('gestante', 'Gestantes', 'contra', 'contraindicación de la clase'),
    C('menstruacion', 'Proceso menstrual', 'contra', 'contraindicación de la clase'),
    C('sensibilidad', 'Trastorno de la sensibilidad o de la circulación', 'contra', 'no percibe o no disipa el calor'),
    C('vascular', 'Enfermedad vascular periférica', 'contra', 'riego insuficiente para disipar el calor'),
    C('cognitivo', 'Deterioro cognitivo que impide informar sensaciones', 'contra', 'no puede avisar de un exceso de calor'),
    C('neoplasia', 'Neoplasia o tumor maligno', 'contra', 'el calor puede favorecer su crecimiento'),
    C('ojos', 'Irradiación sobre los ojos', 'contra', 'daña la visión: gafas opacas'),
    C('piel', 'Dermatitis activa, piel fotosensible o fármacos fotosensibilizantes', 'contra', 'contraindicación de la ficha anterior'),
    C('gonadas', 'Zona de las gónadas', 'contra', 'no se aplica calor sobre ellas'),
    C('implantes', 'Implantes metálicos en la zona', 'contra', 'el metal concentra calor; una fuente lo trata como precaución'),
    C('edema', 'Edema en la zona', 'precaucion', 'el calor puede aumentarlo'),
    C('heridas', 'Heridas abiertas', 'precaucion', 'use menor intensidad y vigile'),
    C('contrairritantes', 'Cremas contrairritantes aplicadas recientemente', 'precaucion', 'riesgo de quemadura'),
    C('desmielinizado', 'Nervios desmielinizados o atrapados', 'precaucion', 'el calor puede bloquear la conducción'),
    C('edad-extrema', 'Niño o adulto mayor', 'precaucion', 'peor regulación térmica')
  ];

  var CONDICIONES_UV = [
    C('ojos', 'Exposición de los ojos sin protección', 'contra', 'daña córnea y cristalino: gafas para paciente y terapeuta'),
    C('lupus', 'Lupus eritematoso sistémico u otras enfermedades autoinmunes fotosensibles', 'contra', 'empeoran con la radiación'),
    C('albinismo', 'Albinismo', 'contra', 'piel sin protección'),
    C('xeroderma', 'Xeroderma pigmentoso', 'contra', 'extrema sensibilidad y riesgo de cáncer'),
    C('porfiria', 'Porfiria', 'contra', 'fotosensibilidad'),
    C('pelagra', 'Pelagra', 'contra', 'fotosensibilidad'),
    C('farmacos', 'Fármacos o suplementos fotosensibilizantes, o antecedente de su uso', 'contra', 'aumentan la sensibilidad (tetraciclinas, sulfamidas, quinolonas, amiodarona, fenotiazinas, antiinflamatorios, algunos diuréticos, hipérico); una fuente lo trata como precaución'),
    C('herpes', 'Erupciones por herpes simple', 'contra', 'contraindicación de la clase y bibliográfica'),
    C('tbc-pulmonar', 'TBC pulmonar activa', 'contra', 'puede empeorar'),
    C('cardiopatia', 'Cardiopatías', 'contra', 'pueden empeorar; la clase indica las descompensadas'),
    C('renal-hepatica', 'Insuficiencia o enfermedad renal o hepática', 'contra', 'puede empeorar'),
    C('diabetes', 'Diabetes descompensada', 'contra', 'contraindicación bibliográfica'),
    C('hipertiroidismo', 'Hipertiroidismo', 'contra', 'contraindicación bibliográfica'),
    C('fiebre', 'Fiebre o infección sistémica activa', 'contra', 'puede empeorar'),
    C('arterioesclerosis', 'Arterioesclerosis avanzada', 'contra', 'contraindicación de la clase'),
    C('ca-piel', 'Cáncer de piel (actual o previo) o lesiones premalignas', 'contra', 'acción carcinogénica: daña la cadena de ADN'),
    C('cicatrices', 'Cicatrices hipertróficas, queloides o atróficas y piel atrófica', 'contra', 'piel vulnerable'),
    C('ulcera-gd', 'Úlceras gastroduodenales', 'contra', 'contraindicación de la clase'),
    C('rosacea', 'Rosácea', 'contra', 'contraindicación de la clase'),
    C('dermopatia-luz', 'Dermopatías por luz', 'contra', 'contraindicación de la clase'),
    C('dermatitis', 'Eccema agudo, psoriasis aguda o dermatitis generalizada', 'contra', 'contraindicación bibliográfica'),
    C('sarcoide', 'Sarcoide (sarcoidosis)', 'contra', 'contraindicación de la clase'),
    C('embarazo', 'Embarazo (zona abdominal)', 'contra', 'contraindicación de la ficha anterior'),
    C('tatuajes', 'Tatuajes densos en la zona', 'contra', 'contraindicación de la ficha anterior'),
    C('fototipo', 'Piel muy clara o fotosensible', 'precaucion', 'determine la MED y use dosis bajas'),
    C('rayos-x', 'Tratamiento reciente con rayos X en la zona', 'precaucion', 'mayor riesgo de cáncer de piel'),
    C('eritema-previo', 'Eritema de la sesión anterior aún presente', 'precaucion', 'no repita la dosis hasta que desaparezca')
  ];

  function parametros(tipo) {
    if (tipo === 'ir') {
      var mod = T.pironLevel(0.5), int = T.pironLevel(1);
      var fila = function (modo, i, t, ef) { return { mode: modo, mc: 'c-coral', freq: 'Lámpara perpendicular a 60 cm', pw: '', int: i, time: t, effect: ef }; };
      return [
        fila('Calor moderado', '0,5 pirón', mod.minutos[0] + '–' + mod.minutos[1] + ' min', 'Analgesia'),
        fila('Calor intenso', '1 pirón, tolerable', int.minutos[0] + '–' + int.minutos[1] + ' min', 'Activación'),
        fila('Descontracturante', 'Según tolerancia', '10–15 min', 'Relajación del músculo estriado'),
        fila('Antiinflamatorio', 'Según tolerancia', '20–30 min', 'Procesos subagudos y crónicos'),
        fila('Sedante', 'Según tolerancia', '30 min', 'Efecto sedativo')
      ];
    }
    var dosis = [1, 2.5, 5, 10].map(function (d) {
      var n = T.erythemaGrade(d).nombre.split(': ');
      return { mode: n[0].split(' (')[0], mc: d < 5 ? 'c-indigo' : 'c-red', freq: String(d).replace('.', ',') + ' MED', pw: '', int: n[1],
        time: d === 1 ? 'Primera sesión; no más de 30 min' : 'Según MED (test de Rollier: ' + T.ROLLIER.join(', ') + ' s)', effect: 'Dosis eritematosa; hasta 20 sesiones y 6 semanas de descanso' };
    });
    return dosis.concat([{ mode: 'UV-C germicida', mc: 'c-indigo', freq: T.BANDS['UV-C'].rango + ' · fuente a 2,5–5 cm', pw: '', int: 'Dosis fija de la fuente',
      time: '30–60 s', effect: 'Bactericida en heridas (la clase no da estas cifras)' }]);
  }

  function lista(c, nivel) { return c.filter(function (x) { return x.nivel === nivel; }).map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; '); }
  function seguridad(c) { return '<strong>Contraindicado:</strong> ' + lista(c, 'contra') + '. <strong>Precaución:</strong> ' + lista(c, 'precaucion') + '.'; }
  function bandas(ids) { return ids.map(function (b) { return '<strong>' + b + ' (' + T.BANDS[b].rango + '):</strong> ' + T.BANDS[b].texto; }).join('<br>'); }

  function aplicarAGuia(fichas, mecanismos) {
    [['ir', '14', MECANISMO_IR, INDICACIONES_IR, CONDICIONES_IR, ['IR-A', 'IR-B', 'IR-C'],
      'En las secciones revisadas no se hallaron ensayos que comparen el infrarrojo con otras formas de calor superficial; su uso se explica por sus efectos fisiológicos.'],
    ['uv', '15', MECANISMO_UV, INDICACIONES_UV, CONDICIONES_UV, ['UV-A', 'UV-B', 'UV-C'],
      'Revisiones sistemáticas apoyan la fototerapia ultravioleta en la psoriasis. En heridas crónicas la investigación de calidad es escasa y contradictoria; se usa como complemento.']
    ].forEach(function (d) {
      var f = fichas.filter(function (x) { return x && x.id === d[0]; })[0];
      var m = mecanismos.filter(function (x) { return x && x.num === d[1]; })[0];
      var texto = d[2].concat([bandas(d[5])]).join('<br><br>');
      f.mecanismo = texto;
      f.indicaciones = d[3];
      f.params = parametros(d[0]);
      f.contra = seguridad(d[4]);
      f.freq_extra = null; /* repetía bandas y dosis con otros valores */
      f.evidencia = d[6];
      m.body = texto;
    });
    fichas.filter(function (x) { return x && x.id === 'uv'; })[0].sub = 'Fototerapia UV-A, UV-B y UV-C — piel, vitamina D y heridas';
  }

  /* el módulo usa estas mismas listas */
  T.CONDITIONS_IR = CONDICIONES_IR;
  T.CONDITIONS_UV = CONDICIONES_UV;
  T.INDICATIONS_IR = INDICACIONES_IR.map(function (i) { return i.tit + ': ' + i.det; });
  T.INDICATIONS_UV = INDICACIONES_UV.map(function (i) { return i.tit + ': ' + i.det; });

  return { MECANISMO: MECANISMO_IR.concat(MECANISMO_UV), MECANISMO_IR: MECANISMO_IR, MECANISMO_UV: MECANISMO_UV,
    INDICACIONES: INDICACIONES_IR.concat(INDICACIONES_UV), INDICACIONES_IR: INDICACIONES_IR, INDICACIONES_UV: INDICACIONES_UV,
    CONDICIONES: CONDICIONES_IR.concat(CONDICIONES_UV), CONDICIONES_IR: CONDICIONES_IR, CONDICIONES_UV: CONDICIONES_UV,
    parametros: parametros, aplicarAGuia: aplicarAGuia, AGENTES: ['fototerapia'] };
})();
if (typeof module !== 'undefined') module.exports = FototerapiaConceptos;
