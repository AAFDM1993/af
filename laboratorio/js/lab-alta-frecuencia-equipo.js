/* Equipo y paciente de alta frecuencia: aparato, aplicadores sobre la zona y lupa con los dipolos.
   Función pura: AFEquipo.svg({zona, aplicacion, encendido}) devuelve el SVG en texto (se prueba en Node).
   La animación es CSS (AFEquipo.CSS) y se apaga con prefers-reduced-motion. */
var AFEquipo = (function () {
  var C = typeof AFCore !== 'undefined' ? AFCore : require('./alta-frecuencia-core.js');

  var INK = '#141B33', MUTED = '#4A5578', ACC = '#7A2E5E', AZUL = '#2F6FD0', ROJO = '#C4321C', VIO = '#5B3A8C', NAR = '#D96C00';
  var PIEL = '#EBBBA5', BORDE = '#9A6652';

  var ZONAS = [['lumbar', 'Lumbar'], ['rodilla', 'Rodilla'], ['hombro', 'Hombro'], ['codo', 'Codo'], ['mano', 'Mano']];
  var APLICACIONES = [['oc-capacitiva', 'Onda corta capacitiva'], ['oc-inductiva', 'Onda corta inductiva'], ['microondas', 'Microondas'],
    ['tecar-capacitiva', 'Tecar capacitiva'], ['tecar-resistiva', 'Tecar resistiva']];

  /* c: centro de la zona · a, b: electrodos a cada lado · o: dirección hacia fuera del cuerpo · giro: inclinación de las placas */
  var SITIOS = {
    lumbar: { c: [440, 276], a: [416, 276], b: [464, 276], o: [1, 0], giro: 0, revisar: ['marcapasos', 'embarazo', 'menstruacion', 'diu', 'diu-precaucion', 'metal', 'sensibilidad'],
      consejo: 'Paciente en decúbito prono, con la zona descubierta y la piel seca.' },
    rodilla: { c: [413, 415], a: [386, 415], b: [440, 415], o: [-1, 0], giro: 0, revisar: ['marcapasos', 'metal', 'trombosis', 'liquido', 'cartilago', 'sensibilidad'],
      consejo: 'Pregunte por prótesis u otro material de osteosíntesis.' },
    hombro: { c: [388, 185], a: [364, 172], b: [412, 198], o: [-0.88, -0.47], giro: 28, revisar: ['marcapasos', 'ojos', 'metal', 'sensibilidad'],
      consejo: 'Zona cercana al tórax y a la cara: proteja los ojos y descarte dispositivos implantados.' },
    codo: { c: [352, 256], a: [328, 243], b: [376, 269], o: [-0.88, -0.47], giro: 28, revisar: ['marcapasos', 'metal', 'cartilago', 'sensibilidad'],
      consejo: 'Aleje el brazo del tronco y retire reloj y pulseras.' },
    mano: { c: [321, 329], a: [299, 317], b: [343, 341], o: [-0.88, -0.47], giro: 28, revisar: ['marcapasos', 'metal', 'sensibilidad', 'isquemia'],
      consejo: 'Retire anillos, reloj y pulseras; use aplicadores pequeños.' }
  };
  var DATOS = {
    'oc-capacitiva': { agente: 'ondacorta', titulo: 'Onda corta', freq: '27,12 MHz', modo: 'capacitiva', pie: 'Dos placas separadas de la piel: la zona queda en el campo eléctrico', lupa: ['Los dipolos giran', 'siguiendo el campo'] },
    'oc-inductiva': { agente: 'ondacorta', titulo: 'Onda corta', freq: '27,12 MHz', modo: 'inductiva', pie: 'Bobina cercana a la piel: el campo magnético induce corrientes', lupa: ['Corrientes inducidas', 'y dipolos girando'] },
    microondas: { agente: 'microondas', titulo: 'Microondas', freq: '915 / 2450 MHz', modo: 'reflector', pie: 'Un reflector a distancia dirige el haz hacia la zona', lupa: ['Los dipolos de agua', 'giran con la onda'] },
    'tecar-capacitiva': { agente: 'tecar', titulo: 'Tecarterapia', freq: '300–1200 kHz', modo: 'capacitiva', pie: 'Pieza de mano aislada sobre la piel y placa de retorno al otro lado', lupa: ['Dipolos y cargas', 'se mueven → calor'] },
    'tecar-resistiva': { agente: 'tecar', titulo: 'Tecarterapia', freq: '300–1200 kHz', modo: 'resistiva', pie: 'Pieza de mano metálica sobre la piel y placa de retorno al otro lado', lupa: ['Dipolos y cargas', 'se mueven → calor'] }
  };

  var MOVIMIENTOS = [['circular', 'Circular'], ['deslizante', 'Deslizante'], ['quieto', 'Quieto']];

  function agenteDe(aplicacion) { return (DATOS[aplicacion] || DATOS['oc-capacitiva']).agente; }
  function revisar(zona, aplicacion) {
    var ids = (SITIOS[zona] || SITIOS.rodilla).revisar, validas = C.condicionesDe(agenteDe(aplicacion));
    return validas.filter(function (c) { return ids.indexOf(c.id) > -1; });
  }
  function consejo(zona) { return (SITIOS[zona] || SITIOS.rodilla).consejo; }

  /* ---------- piezas de dibujo ---------- */
  function r1(v) { return Math.round(v * 10) / 10; }
  function at(o) { var s = ''; for (var k in o) s += ' ' + k + '="' + (typeof o[k] === 'number' ? r1(o[k]) : o[k]) + '"'; return s; }
  function tag(t, o, inner) { return '<' + t + at(o) + (inner === undefined ? '/>' : '>' + inner + '</' + t + '>'); }
  function txt(x, y, s, o) {
    o = o || {};
    var a = { x: x, y: y, 'font-size': o.fs || 16, fill: o.c || INK };
    if (o.a) a['text-anchor'] = o.a;
    if (o.b) a['font-weight'] = 'bold';
    if (o.i) a['font-style'] = 'italic';
    if (o.halo) { a.stroke = '#fff'; a['stroke-width'] = 4; a['paint-order'] = 'stroke'; a['stroke-linejoin'] = 'round'; }
    return tag('text', a, s);
  }
  function trazo(d, col, w, extra) {
    return tag('path', Object.assign({ d: d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, extra || {}));
  }
  function pieza(nombre, inner, extra) { return '<g' + at(Object.assign({ 'data-pieza': nombre }, extra || {})) + '>' + inner + '</g>'; }

  /* ---------- paciente ---------- */
  var MIEMBROS = ['M393 182 L352 256 L321 329', 'M487 182 L528 256 L559 329', 'M418 318 L413 415 L409 508', 'M462 318 L467 415 L471 508'];
  function paciente(espalda) {
    var o = '';
    MIEMBROS.forEach(function (d, i) { var w = i < 2 ? 26 : 34; o += trazo(d, BORDE, w + 3) + trazo(d, PIEL, w); });
    [[321, 329], [559, 329]].forEach(function (p) { o += tag('circle', { cx: p[0], cy: p[1], r: 17, fill: PIEL, stroke: BORDE, 'stroke-width': 1.5 }); });
    [[404, 516], [476, 516]].forEach(function (p) { o += tag('ellipse', { cx: p[0], cy: p[1], rx: 21, ry: 10, fill: PIEL, stroke: BORDE, 'stroke-width': 1.5 }); });
    o += tag('rect', { x: 429, y: 136, width: 22, height: 30, fill: PIEL, stroke: BORDE, 'stroke-width': 1.5 });
    /* tronco */
    o += tag('path', { d: 'M386 176 Q388 158 412 156 H468 Q492 158 494 176 L476 262 L486 330 H394 L404 262 Z', fill: PIEL, stroke: BORDE, 'stroke-width': 1.5 });
    o += tag('path', { d: 'M396 306 H484 L490 352 L449 356 L440 332 L431 356 L390 352 Z', fill: '#4A6491', stroke: '#2C3F63', 'stroke-width': 1.5 });
    o += tag('circle', { cx: 440, cy: 112, r: 31, fill: PIEL, stroke: BORDE, 'stroke-width': 1.5 });
    if (espalda) {
      o += tag('path', { d: 'M409 114 Q406 78 440 79 Q474 78 471 114 Q468 142 440 141 Q412 142 409 114 Z', fill: '#4B3426' });
      o += trazo('M440 166 V304', BORDE, 2, { 'stroke-dasharray': '3 6' }) + trazo('M404 188 Q416 214 428 190 M476 188 Q464 214 452 190', BORDE, 1.5);
    } else {
      o += tag('path', { d: 'M410 106 Q412 78 440 80 Q468 78 470 106 Q455 92 440 94 Q425 92 410 106 Z', fill: '#4B3426' });
      o += tag('circle', { cx: 429, cy: 112, r: 3, fill: INK }) + tag('circle', { cx: 451, cy: 112, r: 3, fill: INK }) + trazo('M431 127 Q440 133 449 127', INK, 2);
      o += tag('path', { d: 'M400 163 Q440 186 480 163 L488 178 L474 250 H406 L392 178 Z', fill: '#DCE6F2', 'fill-opacity': 0.55 });
    }
    return pieza('paciente', o + txt(440, 548, espalda ? 'Vista de espalda' : 'Vista de frente', { a: 'middle', c: MUTED, i: true }), { 'data-vista': espalda ? 'espalda' : 'frente' });
  }

  /* ---------- equipo ---------- */
  function equipo(d, on) {
    var o = tag('rect', { x: 16, y: 150, width: 176, height: 250, rx: 14, fill: '#E4E8F0', stroke: '#1F2540', 'stroke-width': 2 });
    o += tag('rect', { x: 30, y: 166, width: 148, height: 108, rx: 8, fill: on ? '#102A3A' : '#2A2F3F' });
    var luz = on ? '#8CF5C8' : '#8A92A8';
    o += txt(104, 190, d.titulo, { a: 'middle', c: luz, b: true, fs: 18 }) + txt(104, 213, d.modo, { a: 'middle', c: luz }) + txt(104, 237, d.freq, { a: 'middle', c: luz }) +
      txt(104, 263, on ? 'EMITIENDO' : 'APAGADO', { a: 'middle', c: on ? '#FFD34D' : luz, b: true, fs: 15 });
    [62, 146].forEach(function (x) { o += tag('circle', { cx: x, cy: 313, r: 22, fill: '#5C6680', stroke: '#1F2540', 'stroke-width': 2 }) + trazo('M' + x + ' 313 L' + (x + (on ? 12 : -12)) + ' 299', '#fff', 3); });
    o += tag('circle', { cx: 104, cy: 365, r: 11, fill: on ? '#2FBF5B' : '#9AA3AD', stroke: '#1F2540', 'stroke-width': 2 });
    o += trazo('M40 400 V440 M168 400 V440', '#1F2540', 8) + tag('circle', { cx: 40, cy: 448, r: 8, fill: '#1F2540' }) + tag('circle', { cx: 168, cy: 448, r: 8, fill: '#1F2540' });
    return pieza('equipo', o + txt(104, 138, 'Equipo', { a: 'middle', b: true, fs: 18 }));
  }
  function cable(y, p) {
    return trazo('M192 ' + y + ' C262 ' + (y + 120) + ' ' + r1(p[0] - 30) + ' ' + r1(p[1] + 110) + ' ' + r1(p[0]) + ' ' + r1(p[1]), '#1F2540', 3, { 'stroke-opacity': 0.75 });
  }

  /* ---------- aplicadores ---------- */
  function placa(p, giro) {
    return pieza('placa', tag('rect', { x: p[0] - 8, y: p[1] - 25, width: 16, height: 50, rx: 5, fill: '#3E4766', stroke: '#fff', 'stroke-width': 2 }), { transform: 'rotate(' + giro + ' ' + p[0] + ' ' + p[1] + ')' });
  }
  /* polo que alterna de signo: dos rótulos superpuestos que se turnan */
  function polo(p, primero) {
    function cara(signo, col, cls, visible) {
      return '<g class="' + cls + '"' + (visible ? '' : ' opacity="0"') + '>' + tag('circle', { cx: p[0], cy: p[1], r: 13, fill: col, stroke: '#fff', 'stroke-width': 2 }) +
        txt(p[0], p[1] + 7, signo, { a: 'middle', c: '#fff', b: true, fs: 21 }) + '</g>';
    }
    var s = primero ? ['+', '−'] : ['−', '+'], col = primero ? [ROJO, AZUL] : [AZUL, ROJO];
    return pieza('polo', cara(s[0], col[0], 'afq-a', true) + cara(s[1], col[1], 'afq-b', false));
  }
  function alejar(p, desde, d) {
    var dx = p[0] - desde[0], dy = p[1] - desde[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
    return [p[0] + dx / l * d, p[1] + dy / l * d];
  }

  /* Trayectoria del cabezal de tecarterapia (unidades del dibujo) y cómo giran y se estiran la línea de corriente
     para seguirlo desde la placa de retorno. Se muestrea en pasos y se cierra en el punto de partida. */
  var PASOS = 16;
  function trayectoria(mov, tangente) {
    var pts = [], i, t;
    for (i = 0; i <= PASOS; i++) {
      t = i / PASOS * 2 * Math.PI;
      pts.push(mov === 'circular' ? [11 * (Math.cos(t) - 1), 11 * Math.sin(t)] : [tangente[0] * 20 * Math.sin(t), tangente[1] * 20 * Math.sin(t)]);
    }
    return pts;
  }
  function fotogramas(nombre, pts, transformar) {
    return '@keyframes ' + nombre + '{' + pts.map(function (p, i) { return r1(i / PASOS * 100) + '%{transform:' + transformar(p) + '}'; }).join('') + '}';
  }
  function movimiento(id, mov, activa, retorno, tangente) {
    var pts = trayectoria(mov, tangente), bx = retorno[0], by = retorno[1];
    var a0 = Math.atan2(activa[1] - by, activa[0] - bx), l0 = Math.sqrt(Math.pow(activa[0] - bx, 2) + Math.pow(activa[1] - by, 2));
    return '<style>' + fotogramas('afq-m-' + id, pts, function (p) { return 'translate(' + r1(p[0]) + 'px,' + r1(p[1]) + 'px)'; }) +
      fotogramas('afq-l-' + id, pts, function (p) {
        var x = activa[0] + p[0] - bx, y = activa[1] + p[1] - by;
        var da = Math.atan2(y, x) - a0;
        da = Math.atan2(Math.sin(da), Math.cos(da)); /* siempre el giro corto: evita una vuelta entera al cruzar ±180° */
        return 'rotate(' + r1(da * 180 / Math.PI) + 'deg) scale(' + Math.round(Math.sqrt(x * x + y * y) / l0 * 1000) / 1000 + ')';
      }) + '</style>';
  }

  function montaje(app, z, on, mov, id) {
    var d = DATOS[app], c = z.c, o = '', em = '', polos = '';
    var ang = r1(Math.atan2(z.o[1], z.o[0]) * 180 / Math.PI);
    function fuera(dist) { return [c[0] + z.o[0] * dist, c[1] + z.o[1] * dist]; }
    function local(p, inner) { return '<g transform="translate(' + r1(p[0]) + ' ' + r1(p[1]) + ') rotate(' + ang + ')">' + inner + '</g>'; }
    if (app === 'oc-capacitiva') {
      o += cable(285, z.a) + cable(345, z.b) + placa(z.a, z.giro) + placa(z.b, z.giro);
      [-14, 0, 14].forEach(function (k) {
        var mx = (z.a[0] + z.b[0]) / 2 - (z.b[1] - z.a[1]) / 50 * k, my = (z.a[1] + z.b[1]) / 2 + (z.b[0] - z.a[0]) / 50 * k;
        em += trazo('M' + z.a[0] + ' ' + z.a[1] + ' Q' + r1(mx) + ' ' + r1(my * 2 - (z.a[1] + z.b[1]) / 2) + ' ' + z.b[0] + ' ' + z.b[1], AZUL, 3, { 'stroke-dasharray': '7 5', 'class': 'afq-vaiven' });
      });
      polos = polo(alejar(z.a, c, 28), true) + polo(alejar(z.b, c, 28), false);
    } else if (app === 'oc-inductiva') {
      var pb = fuera(62), bob = tag('rect', { x: -11, y: -31, width: 22, height: 62, rx: 10, fill: '#D5D9E3', stroke: '#1F2540', 'stroke-width': 2 });
      [-19, -6, 7, 20].forEach(function (y) { bob += tag('circle', { cx: 0, cy: y, r: 5, fill: '#fff', stroke: '#8A4B12', 'stroke-width': 2.5 }); });
      o += cable(320, pb) + pieza('bobina', local(pb, bob));
      em += local(c, [-14, 0, 14].map(function (y) { return trazo('M48 ' + y + ' H14', VIO, 2.5, { 'stroke-dasharray': '4 5', 'class': 'afq-vaiven' }); }).join('')) +
        tag('ellipse', { cx: c[0], cy: c[1], rx: 20, ry: 14, fill: 'none', stroke: ROJO, 'stroke-width': 3.5, 'stroke-dasharray': '10 5', 'class': 'afq-vaiven' });
    } else if (app === 'microondas') {
      var pr = fuera(76);
      o += cable(320, pr) + pieza('reflector', local(pr, tag('path', { d: 'M-12 -34 Q30 0 -12 34 Q8 0 -12 -34 Z', fill: '#3E4766', stroke: '#1F2540', 'stroke-width': 2 }) + tag('circle', { cx: -6, cy: 0, r: 4, fill: '#F5A623' })));
      /* frentes de onda que salen del reflector, se ensanchan y se apagan al llegar a la zona */
      em += local(pr, [0, 1, 2, 3].map(function (i) { return pieza('onda', trazo('M-14 -22 Q-28 0 -14 22', NAR, 3.5, { 'class': 'afq-viaja', style: 'animation-delay:' + r1(-i * 0.5) + 's' })); }).join(''));
    } else {
      var res = app === 'tecar-resistiva';
      var activa = fuera(c === SITIOS.lumbar.c ? 24 : 20), retorno = c === SITIOS.lumbar.c ? [416, 262] : fuera(-24);
      if (c === SITIOS.lumbar.c) activa = [464, 286];
      var mango = tag('rect', { x: 6, y: -8, width: 40, height: 16, rx: 8, fill: '#5C6680', stroke: '#1F2540', 'stroke-width': 1.5 }) +
        tag('rect', { x: -7, y: -17, width: 15, height: 34, rx: 6, fill: res ? '#B7C0CF' : '#F2C94C', stroke: '#1F2540', 'stroke-width': 1.5 });
      o += cable(285, fuera(c === SITIOS.lumbar.c ? 70 : 62)) + cable(345, retorno);
      o += pieza('placa-retorno', tag('rect', { x: retorno[0] - 15, y: retorno[1] - 22, width: 30, height: 44, rx: 6, fill: '#3E4766', 'fill-opacity': 0.35, stroke: '#1F2540', 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
      /* el cabezal (con su polo) se mueve sobre la piel y la línea de corriente lo sigue desde la placa de retorno */
      var anima = on && mov !== 'quieto', tangente = [-z.o[1], z.o[0]];
      var cabezal = pieza('pieza-mano', local(activa, mango)) + (on ? polo(alejar(activa, retorno, 38), true) : '');
      o += pieza('cabezal', anima ? '<g class="afq-mueve" style="animation-name:afq-m-' + id + '">' + cabezal + '</g>' : cabezal, { 'data-movimiento': mov });
      if (anima) o += movimiento(id, mov, activa, retorno, tangente);
      em += trazo('M' + r1(activa[0]) + ' ' + r1(activa[1]) + ' L' + r1(retorno[0]) + ' ' + r1(retorno[1]), '#0F7B8A', 5,
        anima ? { 'stroke-dasharray': '7 5', 'vector-effect': 'non-scaling-stroke', 'class': 'afq-enlace',
          style: 'animation:afq-l-' + id + ' 4s linear infinite,afq-vaiven .8s ease-in-out infinite alternate;transform-origin:' + r1(retorno[0]) + 'px ' + r1(retorno[1]) + 'px' } :
          { 'stroke-dasharray': '7 5', 'class': 'afq-vaiven' });
      polos = polo(alejar(retorno, activa, 34), false);
      o += txt(440, 572, 'Cuadro gris punteado: placa de retorno, al otro lado de la zona', { a: 'middle', fs: 14, c: MUTED });
    }
    return o + (on ? pieza('emision', em) + polos : '');
  }

  /* ---------- lupa ---------- */
  function lupa(app, c, on) {
    var L = [668, 270], R = 82, d = DATOS[app];
    var o = trazo('M' + (c[0] + 30) + ' ' + (c[1] - 14) + ' L' + L[0] + ' ' + (L[1] - R) + ' M' + (c[0] + 30) + ' ' + (c[1] + 14) + ' L' + L[0] + ' ' + (L[1] + R), NAR, 1.5, { 'stroke-dasharray': '4 4' });
    o += tag('circle', { cx: L[0], cy: L[1], r: R, fill: '#FDF0EA', stroke: '#1F2540', 'stroke-width': 4 });
    if (on && app === 'oc-inductiva') o += tag('circle', { cx: L[0], cy: L[1], r: R - 12, fill: 'none', stroke: ROJO, 'stroke-width': 3, 'stroke-dasharray': '12 7', 'class': 'afq-vaiven' });
    [[-30, -40, 40], [28, -38, -65], [-48, 4, -20], [0, 0, 110], [48, 6, 25], [-26, 44, 155], [30, 42, -130]].forEach(function (q) {
      var forma = '<path d="M0 -9 H-9 a9 9 0 0 0 0 18 H0 Z" fill="' + ROJO + '"/><path d="M0 -9 H9 a9 9 0 0 1 0 18 H0 Z" fill="' + AZUL + '"/>' +
        txt(-9, 5, '+', { a: 'middle', c: '#fff', b: true, fs: 13 }) + txt(9, 5, '−', { a: 'middle', c: '#fff', b: true, fs: 13 });
      /* apagado: cada uno apunta a un lado; encendido: todos giran a la vez con el campo */
      o += pieza('dipolo', on ? '<g class="afq-giro">' + forma + '</g>' : '<g transform="rotate(' + q[2] + ')">' + forma + '</g>', { transform: 'translate(' + (L[0] + q[0]) + ' ' + (L[1] + q[1]) + ')' });
    });
    o += txt(L[0], L[1] - R - 30, 'Lupa: dipolos', { a: 'middle', b: true, fs: 18 }) + txt(L[0], L[1] - R - 12, '(muy ampliados)', { a: 'middle', c: MUTED, fs: 14 });
    var pie = on ? d.lupa : ['Apagado:', 'desordenados'];
    o += txt(L[0], L[1] + R + 24, pie[0], { a: 'middle' }) + txt(L[0], L[1] + R + 44, pie[1], { a: 'middle', b: true });
    if (on) o += txt(L[0], L[1] + R + 70, 'En la realidad: millones', { a: 'middle', c: MUTED, fs: 14, i: true }) + txt(L[0], L[1] + R + 87, 'de cambios por segundo', { a: 'middle', c: MUTED, fs: 14, i: true });
    return pieza('lupa', o);
  }

  /* ---------- dibujo completo ---------- */
  function svg(p) {
    var zona = SITIOS[p.zona] ? p.zona : 'rodilla', app = DATOS[p.aplicacion] ? p.aplicacion : 'oc-capacitiva', on = !!p.encendido;
    var z = SITIOS[zona], d = DATOS[app];
    var mov = MOVIMIENTOS.some(function (m) { return m[0] === p.movimiento; }) ? p.movimiento : 'circular';
    var nombreZ = ZONAS.filter(function (x) { return x[0] === zona; })[0][1];
    var nombreA = APLICACIONES.filter(function (x) { return x[0] === app; })[0][1];
    var aria = nombreZ + ', ' + nombreA.toLowerCase() + ', equipo ' + (on ? 'encendido' : 'apagado') + '. ' + d.pie + '.';
    var o = '<svg viewBox="0 0 760 590" role="img" class="afqsvg" data-zona="' + zona + '" aria-label="' + aria + '">';
    o += tag('rect', { width: 760, height: 590, fill: '#fff' });
    o += txt(16, 30, nombreZ + ' · ' + nombreA, { fs: 22, b: true }) + txt(16, 56, d.pie, { fs: 17, i: true, c: ACC });
    o += equipo(d, on) + paciente(zona === 'lumbar');
    o += pieza('zona', tag('circle', Object.assign({ cx: z.c[0], cy: z.c[1], r: 34, fill: NAR, 'fill-opacity': on ? 0.28 : 0.12, stroke: NAR, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, on ? { 'class': 'afq-calor' } : {})));
    o += montaje(app, z, on, mov, zona + '-' + app + '-' + mov) + lupa(app, z.c, on);
    return o + '</svg>';
  }

  var CSS =
    /* corriente alterna: el campo va y viene (mitad del ciclo en cada sentido, como los polos) */
    '.afqsvg .afq-vaiven{animation:afq-vaiven .8s ease-in-out infinite alternate}@keyframes afq-vaiven{from{stroke-dashoffset:0}to{stroke-dashoffset:-12}}' +
    '.afqsvg .afq-viaja{animation:afq-viaja 2s linear infinite}@keyframes afq-viaja{0%{opacity:0;transform:translate(-6px,0) scale(1,.6)}20%{opacity:1}80%{opacity:.8}100%{opacity:0;transform:translate(-58px,0) scale(1,1.6)}}' +
    '.afqsvg .afq-calor{animation:afq-calor 2.4s ease-in-out infinite alternate}@keyframes afq-calor{from{fill-opacity:.18}to{fill-opacity:.42}}' +
    '.afqsvg .afq-mueve{animation-duration:4s;animation-timing-function:linear;animation-iteration-count:infinite}' +
    '.afqsvg .afq-a{animation:afq-a 1.6s steps(1) infinite}@keyframes afq-a{0%{opacity:1}50%,100%{opacity:0}}' +
    '.afqsvg .afq-b{animation:afq-b 1.6s steps(1) infinite}@keyframes afq-b{0%{opacity:0}50%,100%{opacity:1}}' +
    '.afqsvg .afq-giro{animation:afq-giro 1.6s ease-in-out infinite}@keyframes afq-giro{0%,10%{transform:rotate(0deg)}50%,60%{transform:rotate(180deg)}100%{transform:rotate(360deg)}}' +
    '@media (prefers-reduced-motion: reduce){.afqsvg *{animation: none!important}}';

  return { ZONAS: ZONAS, APLICACIONES: APLICACIONES, MOVIMIENTOS: MOVIMIENTOS, svg: svg, revisar: revisar, agenteDe: agenteDe, consejo: consejo, CSS: CSS };
})();
if (typeof module !== 'undefined') module.exports = AFEquipo;
