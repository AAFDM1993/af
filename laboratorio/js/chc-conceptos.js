/* CHC: conceptos unificados. Aloja además la única función que reescribe la ficha compartida «termo»
   (CHC, parafina y crioterapia). Cifras: laboratorio (clase). Conceptos y seguridad: bibliografía (docs/unificacion/chc.md). */
var ChcConceptos = (function () {
  var T = (typeof CHCCore !== 'undefined') ? CHCCore : require('./chc-core.js');

  var MECANISMO = [
    '<strong>Calor húmedo por conducción:</strong> la compresa cede calor a la piel y al tejido superficial a través de las toallas. Se produce vasodilatación y aumenta el metabolismo local.',
    '<strong>Efectos buscados:</strong> menos dolor y espasmo muscular, y mayor extensibilidad de las partes blandas superficiales; por eso se estira o se moviliza durante la aplicación o justo después. Para estructuras profundas hace falta un agente de calor profundo.'
  ];

  var INDICACIONES = [
    { tit: 'Preparación y adaptación a otros tratamientos', det: 'Antes de estiramientos, movilización, masaje o ejercicio.' },
    { tit: 'Problemas de partes blandas y lesiones deportivas', det: 'Pasada la fase inflamatoria aguda.' },
    { tit: 'Problemas osteoarticulares', det: 'Procesos degenerativos y reumáticos fuera del brote agudo; rigidez articular.' },
    { tit: 'Algias en general', det: 'Dolor y espasmo muscular, por ejemplo cervical y dorsolumbar.' },
    { tit: 'Postinmovilización', det: 'Rigidez tras retirar la inmovilización.' }
  ];

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var CONDICIONES = [
    C('fiebre', 'Fiebre o estado agudo', 'contra', 'el calor agrava el cuadro'),
    C('inflamacion', 'Inflamación o lesión aguda', 'contra', 'aumenta el edema y el sangrado; una fuente lo trata como precaución'),
    C('infeccion', 'Infecciones, sepsis o dermatitis infectada', 'contra', 'el calor favorece la proliferación y la diseminación'),
    C('tuberculosis', 'Tuberculosis', 'contra', 'contraindicación bibliográfica'),
    C('hemorragia', 'Hemorragia activa, reciente o riesgo de sangrado', 'contra', 'la vasodilatación reinicia o aumenta el sangrado'),
    C('piel-sensible', 'Piel sensible', 'contra', 'riesgo de quemadura'),
    C('piel-alterada', 'Alteraciones o lesiones en la piel y heridas abiertas', 'contra', 'riesgo de quemadura, lesión e infección; una fuente lo trata como precaución'),
    C('sensibilidad', 'Alteración de la sensibilidad o anestesia de la zona', 'contra', 'el paciente no siente que se quema'),
    C('cognitivo', 'Deterioro cognitivo que impide informar sensaciones', 'contra', 'no puede avisar de un exceso de calor'),
    C('circulacion', 'Trastorno circulatorio, isquemia o enfermedad vascular periférica', 'contra', 'no disipa el calor; una fuente lo trata como precaución'),
    C('varices', 'Varices y tromboflebitis o trombosis venosa', 'contra', 'la vasodilatación empeora el cuadro venoso y puede desprender un trombo'),
    C('tumor', 'Tumores o neoplasia', 'contra', 'el calor puede favorecer su crecimiento o diseminación'),
    C('gestante', 'Gestantes', 'contra', 'contraindicación de la clase; se evita en especial sobre abdomen y zona lumbar'),
    C('gonadas', 'Zona de las gónadas', 'contra', 'no se aplica calor sobre ellas'),
    C('cardiopatia', 'Enfermedad cardiovascular descompensada', 'contra', 'no tolera la demanda que impone el calor'),
    C('implantes', 'Implantes metálicos en la zona', 'contra', 'el metal concentra calor; una fuente lo trata como precaución'),
    C('insuficiencia-cardiaca', 'Insuficiencia cardíaca', 'precaucion', 'vigile frecuencia cardíaca, presión y mareo'),
    C('edema', 'Edema', 'precaucion', 'el calor puede aumentarlo, sobre todo en posición declive'),
    C('contrairritantes', 'Cremas contrairritantes aplicadas recientemente', 'precaucion', 'no aplique calor encima: riesgo de quemadura'),
    C('desmielinizado', 'Nervios desmielinizados o atrapados', 'precaucion', 'el calor puede bloquear la conducción'),
    C('edad-extrema', 'Niño o adulto mayor', 'precaucion', 'la edad, el sexo, la piel y la masa corporal modifican la tolerancia')
  ];

  var CONTRASTE = 'las contraindicaciones del calor y del frío; microangiopatía diabética; endarteritis arteriosclerótica o enfermedad de Buerger; hipersensibilidad al frío';

  function lista(c, nivel) { return c.filter(function (x) { return x.nivel === nivel; }).map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; '); }
  function seguridadHtml(nombre, c) {
    var p = lista(c, 'precaucion');
    return '<strong>' + nombre + ' — contraindicado:</strong> ' + lista(c, 'contra') + '.' + (p ? ' <strong>Precaución:</strong> ' + p + '.' : '');
  }

  function parametros() {
    var k = T.CONST;
    return [{ mode: 'Compresa húmedo-caliente', mc: 'c-red', freq: 'Tanque a ' + k.tankMinC + '–' + k.tankMaxC + ' °C', pw: '',
      int: 'Envuelta en ' + k.towels + ' toallas; revisar la piel a los ' + k.skinCheckSec[0] + '–' + k.skinCheckSec[1] + ' s',
      time: 'Más de ' + k.minEffectiveMin + ' min (promedio ' + k.avgMin + ')', effect: 'Analgesia, relajación y preparación a otros tratamientos' }];
  }

  /* Ficha «termo» y mecanismo 13: compartidos por CHC, parafina y crioterapia. */
  function aplicarAGuia(fichas, mecanismos) {
    var P = (typeof ParafinaConceptos !== 'undefined') ? ParafinaConceptos : require('./parafina-conceptos.js');
    var F = (typeof CrioConceptos !== 'undefined') ? CrioConceptos : require('./crioterapia-conceptos.js');
    var f = fichas.filter(function (x) { return x && x.id === 'termo'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '13'; })[0];
    function bloque(n, t) { return '<strong><span class="mech-highlight">' + n + '</span></strong><br>' + t.join('<br><br>'); }
    var texto = [bloque('Compresas húmedo-calientes', MECANISMO), bloque('Parafina', P.MECANISMO), bloque('Crioterapia', F.MECANISMO)].join('<br><br>');
    function pre(n, l) { return l.map(function (i) { return { tit: n + ': ' + i.tit, det: i.det }; }); }
    f.sub = 'Agentes térmicos superficiales — compresas húmedo-calientes, parafina, crioterapia y baño de contraste';
    f.mecanismo = texto;
    f.indicaciones = pre('CHC', INDICACIONES).concat(pre('Parafina', P.INDICACIONES), pre('Crioterapia', F.INDICACIONES));
    f.params = parametros().concat(P.parametros(), F.parametros(), [
      { mode: 'Baño de contraste', mc: 'c-purple', freq: '38–44 °C / 10–15 °C alternados', pw: '',
        int: 'Ciclos de 3–4 min calor y 1 min frío; 4–6 ciclos', time: '16–30 min', effect: 'Alternancia vasodilatación–vasoconstricción (la clase no da estas cifras)' }]);
    f.freq_extra = null; /* repetía cifras distintas a las de la clase */
    f.contra = [seguridadHtml('Compresas calientes', CONDICIONES), seguridadHtml('Parafina', P.CONDICIONES),
      seguridadHtml('Crioterapia', F.CONDICIONES), '<strong>Baño de contraste — contraindicado:</strong> ' + CONTRASTE + '.'].join('<br><br>');
    f.evidencia = 'Calor: hay datos favorables para el dolor en algunos cuadros agudos y pocos estudios directos en lumbalgia crónica. Parafina: apoyo sobre todo clínico en rigidez y artropatías de la mano. Frío: se ha descrito eficacia moderada de la inmersión en agua fría frente al dolor muscular tardío.';
    m.body = texto;
  }

  T.CONDITIONS = CONDICIONES; /* el módulo usa estas mismas listas */
  T.INDICATIONS = INDICACIONES.map(function (i) { return i.tit + ': ' + i.det; });

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, CONTRASTE: CONTRASTE, parametros: parametros,
    aplicarAGuia: aplicarAGuia, AGENTES: ['chc', 'parafina', 'crioterapia'] };
})();
if (typeof module !== 'undefined') module.exports = ChcConceptos;
