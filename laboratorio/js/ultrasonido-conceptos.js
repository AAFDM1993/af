/* Ultrasonido: conceptos unificados. Una sola fuente para la ficha de la guía y el módulo del laboratorio.
   Cifras: módulo del laboratorio (clase). Conceptos y seguridad: bibliografía (ver docs/unificacion/ultrasonido.md). */
var UltrasonidoConceptos = (function () {
  var U = (typeof USCore !== 'undefined') ? USCore : require('./us-core.js');

  var MECANISMO = [
    '<strong>Onda mecánica:</strong> un cristal piezoeléctrico vibra y transmite al tejido compresiones y descompresiones. La energía se atenúa al avanzar, más en los tejidos ricos en colágeno y cuanto mayor es la frecuencia: 1 MHz alcanza más profundidad y 3 MHz actúa más superficialmente.',
    '<strong>Efecto térmico (continuo):</strong> la absorción calienta sobre todo tendones, ligamentos, cápsulas y aponeurosis; aumenta la extensibilidad del colágeno, el flujo sanguíneo y la velocidad de conducción, y ayuda a disminuir el dolor y el espasmo.',
    '<strong>Efecto no térmico (pulsado):</strong> en las pausas el calor se disipa y predominan la cavitación estable, la microcorriente y la corriente acústica, que modifican la permeabilidad de la membrana y la actividad de mastocitos, macrófagos y fibroblastos.'
  ];

  var INDICACIONES = [
    { tit: 'Acortamiento de partes blandas', det: 'Modo continuo (térmico), seguido o acompañado de estiramiento; fase subaguda o crónica.' },
    { tit: 'Dolor musculoesquelético', det: 'Elija continuo o pulsado según la fase y la profundidad del tejido.' },
    { tit: 'Lesiones de tendón y ligamento', det: 'Pulsado en la fase aguda; continuo con estiramiento en la crónica con acortamiento.' },
    { tit: 'Cicatrización de heridas, úlceras e incisiones', det: 'Pulsado alrededor del borde o sobre la zona; los resultados de los estudios son contradictorios.' },
    { tit: 'Consolidación de fracturas', det: 'Solo pulsado de baja intensidad; nunca alta intensidad sobre una fractura.' },
    { tit: 'Fonoforesis y depósitos de calcio', det: 'Como complemento del resto del tratamiento.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('neoplasia', 'Tumor maligno confirmado o sospechado', 'contra', 'puede favorecer su crecimiento o diseminación'),
    C('embarazo', 'Embarazo (abdomen, zona lumbar y pelvis)', 'contra', 'el haz no debe alcanzar al feto'),
    C('marcapasos', 'Marcapasos o desfibrilador implantado', 'contra', 'puede alterar o dañar el dispositivo; un libro permite tratar a más de 15 cm'),
    C('tromboflebitis', 'Trombosis o tromboflebitis en la zona', 'contra', 'puede desprender un trombo'),
    C('snc', 'Cráneo, tejido nervioso central o zona de laminectomía', 'contra', 'riesgo de daño del tejido nervioso'),
    C('ojos', 'Ojos', 'contra', 'la cavitación en los líquidos del ojo puede lesionarlo'),
    C('gonadas', 'Órganos reproductores', 'contra', 'puede afectar a los gametos'),
    C('corazon', 'Área del corazón', 'contra', 'puede alterar el potencial de acción cardíaco'),
    C('cuello-anterior', 'Cara anterior del cuello', 'contra', 'cercanía del nervio vago y otras estructuras sensibles'),
    C('epifisis', 'Placas epifisarias abiertas', 'contra', 'puede alterar el crecimiento del hueso'),
    C('cemento', 'Cemento articular o componentes plásticos en la zona', 'contra', 'se calientan con rapidez'),
    C('protesis-metal', 'Prótesis metálicas en la zona', 'contra', 'la onda se refleja en el metal; otras fuentes lo permiten con precaución'),
    C('infeccion', 'Infección activa en la zona', 'contra', 'riesgo de diseminación'),
    C('isquemia', 'Zonas isquémicas o con circulación insuficiente', 'contra', 'no disipan el calor ni responden a la demanda metabólica'),
    C('anestesia-termico', 'Modo térmico con sensibilidad alterada o sin poder informar molestias', 'contra', 'quemadura sin aviso'),
    C('aguda', 'Lesión aguda o subaguda con modo continuo', 'precaucion', 'evite las dosis que calientan en la fase inflamatoria'),
    C('sensibilidad-pulsado', 'Sensibilidad disminuida (modo no térmico)', 'precaucion', 'vigile la piel; no aplique nivel térmico'),
    C('fractura', 'Fractura en la zona', 'precaucion', 'solo dosis baja; la alta intensidad duele y puede retrasar la consolidación'),
    C('mamas', 'Implantes mamarios', 'precaucion', 'no aplique dosis altas: riesgo de rotura'),
    C('varices', 'Várices severas', 'precaucion', 'riesgo de embolia'),
    C('diabetes', 'Diabetes no compensada', 'precaucion', 'respuesta del tejido alterada'),
    C('cancer-previo', 'Antecedente de cáncer en los últimos 5 años', 'precaucion', 'consulte con el médico antes de aplicar')
  ];

  var EVIDENCIA = 'Los resultados de los estudios son desiguales, en parte porque se usan dosis, frecuencias y fases de la lesión muy distintas. Una dosis insuficiente no calienta y un modo mal elegido puede agravar la inflamación o no producir efecto.';
  var TECNICA = '<strong>Técnica de aplicación:</strong> use gel u otro medio de transmisión, mantenga todo el cabezal en contacto y muévalo siempre (alrededor de 4 cm/s), solapando las pasadas; detenido puede quemar. Elija un área de entre 1,5 y 4 veces el área radiante eficaz y guíese por lo que refiere el paciente.';

  function lista(c) { return c.map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; '); }
  var CONTRA_HTML = '<strong>Contraindicado:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'contra'; })) +
    '. <strong>Precaución:</strong> ' + lista(CONDICIONES.filter(function (x) { return x.nivel === 'precaucion'; })) + '.';

  function n(v) { return String(v).replace('.', ','); }
  function parametros() {
    var c = U.CASE_DOSE;
    var extra = {
      aguda: ['Pulsado', 'Sin calor: efecto mecánico'],
      subaguda: ['Pulsado o continuo', 'Estímulo mecánico y calor según el ciclo de trabajo'],
      cronica: ['Continuo', 'Calor profundo antes del estiramiento']
    };
    var filas = U.PHASES.map(function (p) {
      return { mode: 'Fase ' + p.nombre.toLowerCase(), mc: 'c-amber', freq: '1 o 3 MHz según la profundidad', pw: extra[p.id][0],
        int: n(p.wcm2[0]) + '–' + n(p.wcm2[1]) + ' W/cm² · ' + extra[p.id][0].toLowerCase(), time: '5–10 min por área de 2 veces el cabezal', effect: extra[p.id][1] };
    });
    filas.push({ mode: 'Caso de la clase: lesión muscular aguda', mc: 'c-blue', freq: c.mhz + ' MHz', pw: 'Pulsado ' + c.duty * 100 + ' %',
      int: n(c.wcm2) + ' W/cm² (media ' + n(c.wcm2 * c.duty) + ' W/cm²) · pulsado ' + c.duty * 100 + ' %', time: c.minutes + ' min, cabezal de ' + c.headCm2 + ' cm²', effect: 'Una vez al día los primeros días, sin calor ni molestia' });
    return filas;
  }

  /* Reescribe la ficha y el mecanismo de la guía con estos mismos datos. La calculadora de dosis se conserva. */
  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'us'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '3'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = CONTRA_HTML;
    f.evidencia = EVIDENCIA;
    f.tecnica = TECNICA;
    f.freq_extra = null; /* la tabla de frecuencia de pulso no está en la clase y contradecía el cálculo de la intensidad media */
    m.body = MECANISMO.join('<br><br>');
  }

  U.CONDITIONS = CONDICIONES; /* el módulo usa esta misma lista */

  return { AGENTES: ['ultrasonido'], MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, parametros: parametros, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = UltrasonidoConceptos;
