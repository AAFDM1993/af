/* Módulo Alta frecuencia del Laboratorio: simulador didáctico. Aquí solo se dibuja lo que calcula AFCore. */
(function () {
  var K = LabKit, U = K.ui, C = AFCore, CT = AltaFrecuenciaConceptos;

  var NOMBRE = { ondacorta: 'Onda corta', microondas: 'Microondas', tecar: 'Tecarterapia' };
  var CAPA = { piel: ['Piel', '#EBBBA5', 34], grasa: ['Grasa', '#F7E6B2', 54], musculo: ['Músculo', '#C77B68', 78], tendon: ['Tendón y cápsula', '#E4E1D8', 40], hueso: ['Hueso', '#D9C9A8', 52] };

  function palabra(v) { return v <= 0 ? 'nada' : (v < 1 ? 'poco' : (v < 2 ? 'medio' : 'mucho')); }

  /* Corte del tejido: el rojo y la palabra indican cuánto se calienta cada capa. */
  function svg(p, ev) {
    var s = C.sesion(p), X = 20, W = 440, y = 52;
    var titulo = NOMBRE[s.agente] + (s.metodo ? ' · ' + s.metodo : '') + (s.colocacion ? ' · ' + s.colocacion : '') +
      (s.agente === 'ondacorta' ? ' · ' + s.emision : '') + (s.agente === 'microondas' ? ' · ' + (+s.mhz === 915 ? 915 : 2450) + ' MHz' : '');
    var o = '<svg viewBox="0 0 480 340" role="img" aria-label="Calor por capa: ' + C.CAPAS.map(function (c) { return CAPA[c][0] + ' ' + palabra(ev.calor[c]); }).join(', ') + '">';
    o += '<rect width="480" height="340" fill="#fff"/><text x="240" y="22" text-anchor="middle" font-size="17" font-weight="bold" fill="#141B33">' + titulo + '</text>';
    o += '<rect x="150" y="32" width="180" height="16" rx="6" fill="#4A5578"/><text x="240" y="44" text-anchor="middle" font-size="12" fill="#fff">aplicador</text>';
    C.CAPAS.forEach(function (c) {
      var d = CAPA[c], v = ev.calor[c];
      o += '<rect x="' + X + '" y="' + y + '" width="' + W + '" height="' + d[2] + '" fill="' + d[1] + '"/>';
      o += '<rect x="' + X + '" y="' + y + '" width="' + W + '" height="' + d[2] + '" fill="#D7261E" fill-opacity="' + (v / 3 * 0.82).toFixed(2) + '" stroke="#7A5A48" stroke-width="1"/>';
      o += '<text x="' + (X + 12) + '" y="' + (y + d[2] / 2 + 6) + '" font-size="18" font-weight="bold" fill="#141B33" stroke="#fff" stroke-width="4" paint-order="stroke">' + d[0] + ': ' + palabra(v) + '</text>';
      y += d[2];
    });
    if (s.metal) o += '<rect x="330" y="242" width="86" height="22" rx="4" fill="#9AA3AD" stroke="#333" stroke-width="2"/><text x="373" y="258" text-anchor="middle" font-size="13" font-weight="bold" fill="#111">metal</text>';
    if (ev.paciente.piel === 'quemadura') o += '<rect x="' + (X + 2) + '" y="54" width="' + (W - 4) + '" height="30" fill="none" stroke="#7A0000" stroke-width="4" stroke-dasharray="9 5"/><text x="448" y="74" text-anchor="end" font-size="17" font-weight="bold" fill="#7A0000" stroke="#fff" stroke-width="4" paint-order="stroke">QUEMADURA</text>';
    o += '<text x="240" y="330" text-anchor="middle" font-size="13" font-style="italic" fill="#4A5578">Modelo didáctico: muestra tendencias, no temperaturas</text>';
    return o + '</svg>';
  }

  var EVOLUCION = { mejora: 'Mejora: menos dolor y rigidez', 'sin-cambio': 'Sin cambios apreciables', empeora: 'Empeora' };

  function respuestaPaciente(box, ev) {
    var d = U.el('div', 'res ' + (ev.veredicto === 'ok' ? 'ok' : (ev.veredicto === 'ajustar' ? 'warn' : 'bad')));
    d.appendChild(U.el('p', 'afdice', 'El paciente dice: «' + ev.paciente.dice + '»'));
    d.appendChild(U.el('p', '', 'Piel: ' + ev.paciente.piel + '.'));
    d.appendChild(U.el('p', '', 'Evolución: ' + EVOLUCION[ev.paciente.evolucion] + '.'));
    box.appendChild(d);
  }
  function listado(box, textos) {
    var u = U.el('ul', 'l');
    textos.forEach(function (t) { u.appendChild(U.el('li', '', t)); });
    box.appendChild(u);
  }

  /* ---------- controles (iguales en práctica libre y paciente) ---------- */
  function seg(id, rotulo, opciones, defecto, para) {
    return '<div class="row"' + (para ? ' data-para="' + para + '"' : '') + '><label>' + rotulo + '</label><div class="seg" id="' + id + '">' +
      opciones.map(function (o) { return '<button type="button" data-v="' + o[0] + '"' + (o[0] === defecto ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + o[1] + '</button>'; }).join('') + '</div></div>';
  }
  function rango(id, rotulo, min, max, paso, defecto, para) {
    return '<div class="row"' + (para ? ' data-para="' + para + '"' : '') + '><label for="' + id + '">' + rotulo + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + paso + '" value="' + defecto + '"><span class="val" id="' + id + 'v"></span></div>';
  }
  var SEGMENTOS = [
    ['agente', 'Agente', [['ondacorta', 'Onda corta'], ['microondas', 'Microondas'], ['tecar', 'Tecarterapia']], 'ondacorta'],
    ['metodoOC', 'Método', [['capacitivo', 'Capacitivo'], ['inductivo', 'Inductivo']], 'capacitivo', 'ondacorta'],
    ['emision', 'Emisión', [['continua', 'Continua'], ['pulsada', 'Pulsada']], 'continua', 'ondacorta'],
    ['colocacion', 'Colocación', [['transversal', 'Transversal'], ['longitudinal', 'Longitudinal'], ['coplanar', 'Coplanar']], 'transversal', 'colocacion'],
    ['dosis', 'Dosis (sensación)', [['1', 'I'], ['2', 'II'], ['3', 'III'], ['4', 'IV']], '2', 'ondacorta'],
    ['mhz', 'Frecuencia', [['2450', '2450 MHz'], ['915', '915 MHz']], '2450', 'microondas'],
    ['metodoTE', 'Electrodo', [['capacitivo', 'Capacitivo'], ['resistivo', 'Resistivo']], 'capacitivo', 'tecar'],
    ['rango', 'Frecuencia', [['profundo', '300–500 kHz'], ['intermedio', '600–900 kHz'], ['superficial', '1000–1200 kHz']], 'intermedio', 'tecar']
  ];
  var RANGOS = [
    ['distanciaCm', 'Distancia', 0, 20, 1, 8, 'microondas', ' cm'],
    ['potenciaMO', 'Potencia', 0, 300, 5, 100, 'microondas', ' W'],
    ['potenciaTE', 'Potencia', 0, 450, 5, 80, 'tecar', ' W'],
    ['minutos', 'Tiempo', 0, 30, 1, 15, '', ' min']
  ];
  var CONTEXTO = [['obeso', 'Paciente con obesidad'], ['pielHumeda', 'Piel húmeda'], ['metal', 'Metal en la zona']];

  function htmlControles(pre) {
    return SEGMENTOS.map(function (x) { return seg(pre + x[0], x[1], x[2], x[3], x[4]); }).join('') +
      RANGOS.map(function (x) { return rango(pre + x[0], x[1], x[2], x[3], x[4], x[5], x[6]); }).join('');
  }

  function controles(root, pre, alCambiar) {
    var v = {};
    function $(id) { return root.getElementById(pre + id); }
    function visibles() {
      SEGMENTOS.concat(RANGOS).forEach(function (x) {
        var para = x.length > 5 ? x[6] : x[4];
        if (!para) return;
        var oculto = para === 'colocacion' ? !(v.agente === 'ondacorta' && v.metodoOC === 'capacitivo') : v.agente !== para;
        var nodo = $(x[0]);
        (nodo.closest('.row') || nodo).hidden = oculto;
      });
    }
    function marcar(box, valor) {
      [].forEach.call(box.children, function (b) { var on = b.getAttribute('data-v') === valor; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    }
    function cambio() { visibles(); if (alCambiar) alCambiar(); }
    SEGMENTOS.forEach(function (x) {
      v[x[0]] = x[3];
      U.seg($(x[0]), function (nuevo) { v[x[0]] = nuevo; marcar($(x[0]), nuevo); cambio(); });
    });
    RANGOS.forEach(function (x) {
      v[x[0]] = x[5];
      U.slider(root, pre + x[0], function (n) { return n + x[7]; }, function (n) { v[x[0]] = n; cambio(); });
    });
    visibles();
    return {
      get: function () {
        return { agente: v.agente, metodo: v.agente === 'tecar' ? v.metodoTE : v.metodoOC, emision: v.emision, colocacion: v.colocacion,
          dosis: +v.dosis, mhz: +v.mhz, rango: v.rango, distanciaCm: v.distanciaCm,
          potenciaW: v.agente === 'tecar' ? v.potenciaTE : v.potenciaMO, minutos: v.minutos };
      },
      reiniciar: function () {
        SEGMENTOS.forEach(function (x) { v[x[0]] = x[3]; marcar($(x[0]), x[3]); });
        RANGOS.forEach(function (x) { v[x[0]] = x[5]; $(x[0]).value = x[5]; $(x[0] + 'v').textContent = x[5] + x[7]; });
        visibles();
      }
    };
  }

  /* ---------- pestañas ---------- */
  var T1 =
    '<div class="card"><h2>Ajustes</h2>' +
    seg('afLfase', 'Fase', [['agudo', 'Aguda'], ['subagudo', 'Subaguda'], ['cronico', 'Crónica']], 'cronico') + htmlControles('afL') +
    '<div class="row">' + CONTEXTO.map(function (x) { return '<label class="chk" style="min-width:0"><input type="checkbox" id="afL' + x[0] + '"> ' + x[1] + '</label>'; }).join('') + '</div>' +
    '<p class="note">En práctica libre no se revisan contraindicaciones: eso se practica en la pestaña Paciente.</p></div>' +
    '<div class="card"><h2>Qué ocurre en el paciente</h2><div id="afLsvg"></div><div id="afLres" aria-live="polite"></div></div>';

  var T2 =
    '<div><div class="card"><h2>El paciente</h2><select id="afPcaso" aria-label="Caso"></select><p id="afPtexto"></p></div>' +
    '<div class="card"><h2>1 · Pregunta y examina</h2><div class="afq" id="afPpreg"></div></div></div>' +
    '<div><div class="card" id="afPdecide"><h2>2 · Decide el tratamiento</h2>' + htmlControles('afP') +
    '<button type="button" class="act" id="afPaplicar">Aplicar tratamiento</button><button type="button" class="act alt" id="afPno">No tratar</button></div>' +
    '<div class="card" id="afPpanel" hidden><div id="afPres" aria-live="polite"></div><div id="afPsvg"></div>' +
    '<button type="button" class="act" id="afPreintentar">Reintentar</button><button type="button" class="act alt" id="afPsiguiente">Siguiente paciente</button></div></div>';

  var T3 = U.safeHtml('afS');

  var CSS = 'section.tab>*{min-width:0}select{width:100%}.afq{display:flex;flex-wrap:wrap;gap:6px}.afq button{font:inherit;font-size:16px;text-align:left;padding:5px 10px;border:2px solid var(--line);border-radius:8px;background:#fff;color:var(--ink);cursor:pointer}' +
    '.afq button.no{background:#E3F2E8;border-color:var(--ok)}.afq button.si{background:#FBE3E0;border-color:var(--bad);font-weight:bold}' +
    '.afdice{font-size:22px;font-weight:bold}#afPdecide button:disabled,.afq button:disabled{opacity:.55;cursor:default}';

  var def = U.build({
    id: 'alta-frecuencia', title: 'Alta frecuencia', subtitle: 'Onda corta, microondas y tecarterapia · simulador didáctico', accent: '#7A2E5E', css: CSS,
    tabs: [
      { title: 'Práctica libre', html: T1, init: function (root) {
        var fase = 'cronico', ctl;
        function upd() {
          var p = ctl.get(); p.fase = fase;
          CONTEXTO.forEach(function (x) { p[x[0]] = root.getElementById('afL' + x[0]).checked; });
          var ev = C.evaluar(p);
          root.getElementById('afLsvg').innerHTML = svg(p, ev);
          var box = root.getElementById('afLres'); box.innerHTML = '';
          var b = U.el('div');
          U.badge(b, ev.veredicto === 'ok' ? 'ok' : (ev.veredicto === 'ajustar' ? 'warn' : 'bad'),
            ev.veredicto === 'ok' ? 'Sesión adecuada' : (ev.veredicto === 'ajustar' ? 'Hay que ajustar' : 'Riesgo para el paciente'));
          box.appendChild(b);
          respuestaPaciente(box, ev);
          listado(box, ev.alertas.map(function (a) { return a.texto; }));
        }
        ctl = controles(root, 'afL', upd);
        U.seg(root.getElementById('afLfase'), function (v) { fase = v; upd(); });
        CONTEXTO.forEach(function (x) { root.getElementById('afL' + x[0]).addEventListener('change', upd); });
        upd();
      } },
      { title: 'Paciente', html: T2, init: function (root) {
        function $(id) { return root.getElementById('afP' + id); }
        var sel = $('caso'), preguntadas = [], ctl;
        C.CASES.forEach(function (c, i) { var o = U.el('option', '', 'Paciente ' + (i + 1) + ' · ' + c.titulo); o.value = i; sel.appendChild(o); });
        function actual() { return C.CASES[+sel.value]; }
        /* Tras decidir se ve la respuesta: todo queda bloqueado hasta reintentar o cambiar de paciente. */
        function bloquear(si) { [].forEach.call(root.querySelectorAll('#afPdecide button, #afPdecide input, #afPpreg button'), function (e) { e.disabled = si; }); }
        function ocultar() { $('panel').hidden = true; $('res').innerHTML = ''; $('svg').innerHTML = ''; bloquear(false); }
        function preguntas() {
          var box = $('preg'); box.innerHTML = '';
          C.CONDITIONS.forEach(function (cond) {
            var b = U.el('button', '', '¿' + cond.label + '?'); b.type = 'button';
            b.addEventListener('click', function () {
              if (preguntadas.indexOf(cond.id) > -1) return;
              var si = actual().presentes.indexOf(cond.id) > -1;
              preguntadas.push(cond.id);
              b.className = si ? 'si' : 'no'; b.textContent = cond.label + ': ' + (si ? 'SÍ' : 'No');
            });
            box.appendChild(b);
          });
        }
        function nuevo() { preguntadas = []; $('texto').textContent = actual().texto; preguntas(); if (ctl) ctl.reiniciar(); ocultar(); }
        function decidir(tratar) {
          var p = ctl.get(), r = C.calificar(actual(), preguntadas.slice(), { tratar: tratar, p: p }), box = $('res');
          ocultar(); $('panel').hidden = false; bloquear(true);
          var b = U.el('div');
          U.badge(b, r.resultado === 'correcto' ? 'ok' : (r.resultado === 'mejorable' ? 'warn' : 'bad'),
            r.resultado === 'correcto' ? 'Correcto' : (r.resultado === 'mejorable' ? 'Mejorable' : 'Inseguro'));
          box.appendChild(b);
          if (r.evaluacion) {
            respuestaPaciente(box, r.evaluacion);
            p.metal = actual().presentes.indexOf('metal') > -1;
            $('svg').innerHTML = svg(p, r.evaluacion);
          }
          listado(box, r.mensajes);
          box.appendChild(U.el('p', 'res', actual().respuesta));
        }
        ctl = controles(root, 'afP');
        sel.addEventListener('change', nuevo);
        $('aplicar').addEventListener('click', function () { decidir(true); });
        $('no').addEventListener('click', function () { decidir(false); });
        $('reintentar').addEventListener('click', nuevo);
        $('siguiente').addEventListener('click', function () { sel.value = (+sel.value + 1) % C.CASES.length; nuevo(); });
        sel.value = 0; nuevo();
      } },
      { title: 'Seguridad', html: T3, init: function (root) {
        var ul = root.getElementById('afSind');
        CT.INDICACIONES.forEach(function (i) { ul.appendChild(U.el('li', '', i.tit + ' — ' + i.det)); });
        U.checker(root, 'afSchk', C.CONDITIONS);
      } }
    ]
  });
  LabCore.register(def);
})();
