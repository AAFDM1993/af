/* Interferencial: conceptos unificados (ficha de la guía y módulo del laboratorio).
   Cifras: interferencial-core.js (clase). Conceptos y seguridad: bibliografía (docs/unificacion/interferencial.md).
   También define la lista de seguridad común (BASE) que usan galvánica, diadinámicas, alto voltaje y Onda H:
   cargue este archivo antes que los demás *-conceptos.js de ese grupo. */
var InterferencialConceptos = (function () {
  var I = (typeof InterferencialCore !== 'undefined') ? InterferencialCore : require('./interferencial-core.js');

  function C(id, label, nivel, por) { return { id: id, label: label, nivel: nivel, por: por }; }
  var COMUNES = [
    C('marcapasos', 'Marcapasos, desfibrilador u otro dispositivo electrónico implantado, o arritmia inestable', 'contra', 'la corriente puede interferir con el dispositivo o agravar la arritmia'),
    C('cardiopatia', 'Cardiopatías', 'contra', 'la clase y la bibliografía en español las contraindican; otra fuente las trata como precaución'),
    C('seno-carotideo', 'Cara anterior o lateral del cuello (seno carotídeo)', 'contra', 'puede alterar la frecuencia cardíaca y la presión'),
    C('organos', 'Sobre ojos, gónadas, área cardíaca (aplicación transtorácica) o de forma transcraneal', 'contra', 'la corriente no debe atravesar estos órganos'),
    C('laringe', 'Zona de la laringe', 'contra', 'riesgo de espasmo'),
    C('mucosas', 'Mucosas', 'contra', 'no se estimulan'),
    C('tromboflebitis', 'Trombosis arterial o venosa, o tromboflebitis en la zona', 'contra', 'riesgo de desprender un trombo'),
    C('embarazo', 'Embarazo', 'contra', 'no se ha establecido la seguridad sobre el feto (sobre todo abdomen, zona lumbar, pelvis y caderas)'),
    C('neoplasia', 'Tumor maligno confirmado o sospechado', 'contra', 'la estimulación podría favorecer su crecimiento o diseminación'),
    C('heridas', 'Heridas, hematomas recientes, dermatitis u otras lesiones de la piel bajo los electrodos', 'contra', 'la piel pierde su barrera y la corriente se concentra: riesgo de quemadura'),
    C('hipersensibilidad', 'Hipersensibilidad cutánea o quemaduras', 'contra', 'mala tolerancia y daño de la piel'),
    C('anestesia', 'Sensibilidad disminuida o ausente', 'contra', 'no percibe el ardor de alerta: quemadura sin aviso'),
    C('cognitivo', 'Deterioro cognitivo o estado mental que impide cooperar e informar sensaciones', 'contra', 'no puede avisar de un exceso de intensidad'),
    C('isquemia', 'Zonas isquémicas', 'contra', 'poco aporte de sangre para disipar los efectos de la corriente'),
    C('epilepsia', 'Epilepsia', 'contra', 'el estímulo puede desencadenar una crisis; la zona craneal es la de mayor riesgo'),
    C('fiebre', 'Fiebre', 'contra', 'no se aplica corriente en un paciente febril'),
    C('descompensada', 'Enfermedad crónica descompensada', 'contra', 'primero debe estabilizarse'),
    C('implantes', 'Endoprótesis, osteosíntesis u otro metal en la zona', 'precaucion', 'controle la intensidad; con corriente polarizada hay riesgo de quemadura química'),
    C('infeccion', 'Infección aguda en la zona', 'precaucion', 'la aplicación podría diseminarla'),
    C('mental', 'Enfermedad mental', 'precaucion', 'confirme que comprende y coopera'),
    C('neurovegetativa', 'Respuestas neurovegetativas exageradas', 'precaucion', 'vigile mareo, sudoración o cambios de presión')
  ];

  /* Copia de la lista común con cambios por agente ({id: {campos}}) y condiciones añadidas. */
  function BASE(cambios, extras) {
    return COMUNES.map(function (c) {
      var o = (cambios || {})[c.id] || {};
      return C(c.id, o.label || c.label, o.nivel || c.nivel, o.por || c.por);
    }).concat(extras || []);
  }
  function contraHtml(cond) {
    function de(n) {
      return cond.filter(function (x) { return x.nivel === n; })
        .map(function (x) { return x.label.charAt(0).toLowerCase() + x.label.slice(1); }).join('; ');
    }
    return '<strong>Contraindicado:</strong> ' + de('contra') + '. <strong>Precaución:</strong> ' + de('precaucion') + '.';
  }

  var MECANISMO = [
    '<strong>Dos corrientes de media frecuencia que se cruzan:</strong> la piel opone menos resistencia a la media frecuencia, así que se tolera bien y alcanza tejidos profundos. Donde se cruzan, la amplitud sube y baja con una frecuencia igual a la diferencia entre ambas (AMF), que es la frecuencia de tratamiento. Al ser alterna no tiene efectos polares.',
    '<strong>Analgesia:</strong> se estimulan las fibras mielinizadas gruesas, que en la médula compiten con la señal dolorosa (compuerta). También se describen un bloqueo periférico del impulso doloroso y la regulación neurovegetativa del segmento.',
    '<strong>Circulación y músculo:</strong> los barridos de frecuencias bajas activan el bombeo muscular, ayudan a reabsorber el edema y relajan; con intensidad motora provocan contracciones.',
    '<strong>Acomodación:</strong> aparece con facilidad; se retrasa variando la AMF (barrido) o subiendo la intensidad.'
  ];

  var INDICACIONES = [
    { tit: 'Dolor musculoesquelético traumático, degenerativo o reumático', det: 'Algias vertebrales, también posturales, y procesos reumatológicos. Útil cuando la zona es profunda.' },
    { tit: 'Contracturas y espasmo muscular', det: 'Relajación por bombeo circulatorio.' },
    { tit: 'Contusiones, esguinces y luxaciones', det: 'Dolor y edema; elija la AMF según la fase.' },
    { tit: 'Bursitis y tendinopatías', det: 'Indicación de la clase.' },
    { tit: 'Neuralgias y dolor radicular', det: 'Incluye compresiones radiculares con contractura paravertebral.' },
    { tit: 'Edema y trastornos de la circulación', det: 'Barridos de frecuencia baja.' },
    { tit: 'Atrofia y reeducación muscular', det: 'Con intensidad motora, como complemento del ejercicio.' },
    { tit: 'Disfunción del suelo pélvico', det: 'Con indicación específica; respete las contraindicaciones.' }
  ];

  var CONDICIONES = BASE({
    implantes: { label: 'Implantes metálicos, endoprótesis u osteosíntesis entre los electrodos', nivel: 'contra', por: 'la ficha de la guía lo contraindica; un libro lo trata como precaución porque la media frecuencia no es polarizada' }
  }, [C('glandulas', 'Aplicación directa sobre glándulas endocrinas', 'precaucion', 'contraindicación relativa según la bibliografía')]);

  function rango(a) { return a[0] === a[1] ? String(a[0]) : a[0] + '–' + a[1]; }
  function parametros() {
    return I.TABLE.map(function (r) {
      return { mode: 'AMF ' + rango([r.lo, r.hi]) + ' Hz', mc: 'c-green', freq: 'AMF ' + rango([r.lo, r.hi]) + ' Hz',
        pw: 'Portadora ' + I.CARRIER_HZ + ' Hz', int: 'Agudo: mitis (mínima). Subagudo o crónico: obvia a fortis',
        time: rango(I.MINUTOS) + ' min', effect: r.texto };
    });
  }

  function aplicarAGuia(fichas, mecanismos) {
    var f = fichas.filter(function (x) { return x && x.id === 'inter'; })[0];
    var m = mecanismos.filter(function (x) { return x && x.num === '2'; })[0];
    f.mecanismo = MECANISMO.join('<br><br>');
    f.indicaciones = INDICACIONES;
    f.params = parametros();
    f.contra = contraHtml(CONDICIONES);
    f.freq_extra = null; /* portadoras que el laboratorio no usa */
    f.evidencia = 'Una revisión de 2010 citada en la bibliografía halló que puede disminuir el dolor muscular, de partes blandas y posoperatorio; la mayoría de las comparaciones no demuestran que supere a la corriente pulsada tipo TENS.';
    m.body = MECANISMO.join('<br><br>');
  }

  I.CONDITIONS = CONDICIONES;

  return { MECANISMO: MECANISMO, INDICACIONES: INDICACIONES, CONDICIONES: CONDICIONES, AGENTES: ['interferencial'],
    BASE: BASE, contraHtml: contraHtml, parametros: parametros, aplicarAGuia: aplicarAGuia };
})();
if (typeof module !== 'undefined') module.exports = InterferencialConceptos;
