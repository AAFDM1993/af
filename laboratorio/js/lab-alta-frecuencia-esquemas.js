/* Esquemas de alta frecuencia: corte del tejido con el aplicador propio de cada método.
   Función pura: AFEsquemas.svg(p, ev, prefijo) devuelve el SVG en texto (se prueba en Node).
   Lo que se calienta y la piel del paciente salen de AFCore (ev); aquí solo se dibuja.
   La animación es CSS (AFEsquemas.CSS) y se apaga con prefers-reduced-motion. */
var AFEsquemas = (function () {
  var C = typeof AFCore !== 'undefined' ? AFCore : require('./alta-frecuencia-core.js');

  var W = 480, H = 580, X0 = 40, X1 = 440, CX = 260, PIEL = 200;
  var INK = '#141B33', MUTED = '#4A5578', ACC = '#7A2E5E', AZUL = '#2F6FD0', VIO = '#5B3A8C', NAR = '#D96C00', TEAL = '#0F7B8A', AMAR = '#FFC53D', QUEMA = '#7A0000';
  var CAPA = {
    piel: { nombre: 'Piel', alto: 30 },
    grasa: { nombre: 'Grasa', alto: 46, obeso: 84 },
    musculo: { nombre: 'Músculo', alto: 74 },
    tendon: { nombre: 'Tendón y cápsula', alto: 38 },
    hueso: { nombre: 'Hueso', alto: 52 }
  };
  var ROMANO = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
  var RANGO = { profundo: '300–500 kHz', intermedio: '600–900 kHz', superficial: '1000–1200 kHz' };
  var PROFUNDIDAD = { superficial: 0.3, intermedio: 0.55, profundo: 0.85 };

  /* Mismos umbrales que la práctica escrita: nada / poco / medio / mucho. */
  function palabra(v) { return v <= 0 ? 'nada' : (v < 1 ? 'poco' : (v < 2 ? 'medio' : 'mucho')); }

  function r1(v) { return Math.round(v * 10) / 10; }
  function num(v, d) { v = +v; return isFinite(v) ? v : d; }
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function at(o) { var s = ''; for (var k in o) s += ' ' + k + '="' + (typeof o[k] === 'number' ? r1(o[k]) : o[k]) + '"'; return s; }
  function tag(t, o, inner) { return '<' + t + at(o) + (inner === undefined ? '/>' : '>' + inner + '</' + t + '>'); }
  function txt(x, y, s, o) {
    o = o || {};
    var a = { x: x, y: y, 'font-size': o.fs || 16, fill: o.c || INK };
    if (o.a) a['text-anchor'] = o.a;
    if (o.b) a['font-weight'] = 'bold';
    if (o.i) a['font-style'] = 'italic';
    if (o.halo !== false) { a.stroke = o.halo || '#fff'; a['stroke-width'] = o.hw || 4; a['paint-order'] = 'stroke'; a['stroke-linejoin'] = 'round'; }
    return tag('text', a, s);
  }

  /* Geometría de las capas (la grasa engorda con obesidad). */
  function capas(obeso) {
    var y = PIEL, g = {};
    C.CAPAS.forEach(function (c) {
      var h = (obeso && CAPA[c].obeso) || CAPA[c].alto;
      g[c] = { y: y, h: h, m: y + h / 2 };
      y += h;
    });
    g.fin = y; g.base = y + 10;
    return g;
  }

  function defs(id) {
    return '<defs>' +
      '<pattern id="' + id + 'piel" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#EBBBA5"/><path d="M0 4 Q6 0 12 4 T24 4" fill="none" stroke="#D9967D" stroke-width="1.2"/></pattern>' +
      '<pattern id="' + id + 'grasa" width="22" height="18" patternUnits="userSpaceOnUse"><rect width="22" height="18" fill="#F7E6B2"/><circle cx="6" cy="6" r="5" fill="none" stroke="#E0C47A" stroke-width="1.2"/><circle cx="17" cy="13" r="5" fill="none" stroke="#E0C47A" stroke-width="1.2"/></pattern>' +
      '<pattern id="' + id + 'musculo" width="40" height="10" patternUnits="userSpaceOnUse"><rect width="40" height="10" fill="#C98472"/><path d="M0 5 H40" stroke="#AE6553" stroke-width="2"/><path d="M14 0 V10" stroke="#AE6553" stroke-width="1"/></pattern>' +
      '<pattern id="' + id + 'tendon" width="30" height="8" patternUnits="userSpaceOnUse"><rect width="30" height="8" fill="#EEEADF"/><path d="M0 4 Q7.5 1 15 4 T30 4" fill="none" stroke="#C9BFA6" stroke-width="1.3"/></pattern>' +
      '<pattern id="' + id + 'hueso" width="20" height="16" patternUnits="userSpaceOnUse"><rect width="20" height="16" fill="#E6D7B5"/><circle cx="5" cy="5" r="3" fill="#D5C095"/><circle cx="15" cy="11" r="2.4" fill="#D5C095"/><path d="M5 8 L13 10" stroke="#CDB688" stroke-width="1"/></pattern>' +
      '<radialGradient id="' + id + 'brillo"><stop offset="0" stop-color="#FFF4B0" stop-opacity="1"/><stop offset="0.45" stop-color="#FF9A1F" stop-opacity="0.85"/><stop offset="1" stop-color="#E0391B" stop-opacity="0"/></radialGradient>' +
      '</defs>';
  }

  /* ---------- tejido ---------- */
  function tejido(id, g, ev, obeso) {
    var o = '';
    C.CAPAS.forEach(function (c) {
      var L = g[c], v = num(ev.calor[c], 0);
      o += '<g' + at({ 'data-pieza': 'capa-' + c, 'data-alto': L.h }) + '>' +
        tag('rect', { x: X0, y: L.y, width: X1 - X0, height: L.h, fill: 'url(#' + id + c + ')' }) +
        tag('rect', { x: X0, y: L.y, width: X1 - X0, height: L.h, fill: '#D7261E', 'fill-opacity': (v / 3 * 0.72).toFixed(2), stroke: '#7A5A48', 'stroke-width': 1 }) + '</g>';
    });
    /* el otro lado del miembro: piel */
    o += tag('rect', { x: X0, y: g.fin, width: X1 - X0, height: 10, fill: 'url(#' + id + 'piel)', stroke: '#7A5A48', 'stroke-width': 1 });
    return o;
  }
  function rotulosCapas(g, ev) {
    return C.CAPAS.map(function (c) {
      return txt(52, g[c].m + 7, CAPA[c].nombre + ': ' + palabra(num(ev.calor[c], 0)), { fs: 20, b: true, hw: 5 });
    }).join('');
  }

  /* ---------- piezas comunes ---------- */
  function placa(x, y, w, h, lado, rot) {
    var o = '<g' + at({ 'data-pieza': 'placa', 'data-lado': lado }) + '>' +
      tag('rect', { x: x, y: y, width: w, height: h, rx: 6, fill: '#C9CED9', stroke: '#1F2540', 'stroke-width': 1.5 }) +
      tag('rect', { x: x + 4, y: y + 4, width: w - 8, height: h - 8, rx: 3, fill: '#3E4766' });
    if (rot !== false) o += txt(x + w / 2, y + h / 2 + 5, 'placa', { fs: 15, a: 'middle', c: '#fff', b: true, halo: false });
    return o + '</g>';
  }
  function aire(x, y, a) { return '<g data-pieza="aire">' + txt(x, y, 'aire', { fs: 16, c: MUTED, i: true, a: a || 'start' }) + '</g>'; }
  function franjaAire(x, y, w, h) { return tag('rect', { x: x, y: y, width: w, height: h, fill: '#DDEBF7', 'fill-opacity': 0.7 }); }
  function brazo(x, y1, y2) { return tag('path', { d: 'M' + x + ' ' + y1 + ' V' + y2, stroke: '#4A5578', 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }); }
  function trazo(d, col, w, op, dash, cls) {
    var a = { d: d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-opacity': op.toFixed(2), 'stroke-linecap': 'round' };
    if (dash) a['stroke-dasharray'] = dash;
    if (cls) a['class'] = cls;
    return tag('path', a);
  }
  /* grupo de emisión: en pulsada parpadea (trenes con pausas) */
  function emision(pieza, pulsada, inner, extra) {
    return '<g' + at(Object.assign({ 'data-pieza': pieza }, extra || {})) + (pulsada ? ' class="afe-pulso"' : '') + '>' + inner + '</g>';
  }

  /* ---------- onda corta capacitiva ---------- */
  function capacitiva(s, g, k, pul) {
    var o = '', d = pul ? '5 12' : '10 5', w = 1.6 + 1.8 * k, op = 0.45 + 0.55 * k, emi = '', zona;
    if (s.colocacion === 'longitudinal') {
      var ya = PIEL + 4, yb = g.fin + 6;
      o += franjaAire(24, ya, 16, yb - ya) + franjaAire(440, ya, 16, yb - ya);
      o += placa(6, ya, 18, yb - ya, 'izquierda', false) + placa(456, ya, 18, yb - ya, 'derecha', false);
      o += txt(4, PIEL - 10, 'placa', { fs: 16, b: true }) + txt(476, PIEL - 10, 'placa', { fs: 16, b: true, a: 'end' });
      o += aire(32, PIEL - 30, 'start');
      /* campo a lo largo de las capas: más líneas por el músculo, que conduce mejor */
      var ys = [g.piel.y + 8, g.grasa.y + g.grasa.h * 0.3, g.grasa.y + g.grasa.h * 0.78, g.musculo.y + 12, g.musculo.m, g.musculo.y + g.musculo.h - 12, g.tendon.y + 10, g.hueso.y + 14];
      ys.forEach(function (y) { emi += trazo('M24 ' + r1(y) + ' H456', AZUL, w, op, d, 'afe-e'); });
      zona = [X0, X1];
      o += emision('campo-e', pul, emi, { 'data-forma': 'a-lo-largo' });
    } else if (s.colocacion === 'coplanar') {
      o += franjaAire(95, 178, 330, 22);
      o += brazo(158, 96, 156) + brazo(362, 96, 156);
      o += placa(95, 156, 125, 22, 'arriba') + placa(300, 156, 125, 22, 'arriba');
      o += aire(430, 194);
      /* arcos de placa a placa que solo bajan a las capas superficiales */
      [16, 40, 66, 92].forEach(function (p, i) {
        var x1 = 205 - i * 25, x2 = 2 * CX - x1, cy = 178 + (PIEL + p - 178) / 0.75;
        emi += trazo('M' + x1 + ' 178 C' + x1 + ' ' + r1(cy) + ' ' + x2 + ' ' + r1(cy) + ' ' + x2 + ' 178', AZUL, w, op, d, 'afe-e');
      });
      zona = [110, 410];
      o += emision('campo-e', pul, emi, { 'data-forma': 'superficial' });
    } else {
      var yp = g.base + 18;
      o += franjaAire(150, 178, 220, 22) + franjaAire(150, g.base, 220, 18);
      o += brazo(CX, 96, 156);
      o += placa(150, 156, 220, 22, 'arriba') + placa(150, yp, 220, 22, 'abajo');
      o += aire(376, 194) + aire(376, g.base + 14);
      for (var x = 166; x <= 356; x += 31.5) emi += trazo('M' + r1(x) + ' 178 V' + yp, AZUL, w, op, d, 'afe-e');
      zona = [150, 370];
      o += emision('campo-e', pul, emi, { 'data-forma': 'atraviesa' });
    }
    return { o: o, zona: zona };
  }

  /* ---------- onda corta inductiva ---------- */
  function inductiva(s, g, ev, k, pul) {
    var o = '', emi = '';
    o += franjaAire(170, 176, 180, 24);
    o += brazo(CX, 96, 122);
    o += '<g data-pieza="bobina">' + tag('rect', { x: 170, y: 122, width: 180, height: 54, rx: 24, fill: '#D5D9E3', stroke: '#1F2540', 'stroke-width': 1.5 }) +
      txt(CX, 143, 'bobina', { fs: 16, b: true, a: 'middle', halo: false });
    [196, 214, 232].forEach(function (x) { o += tag('circle', { cx: x, cy: 160, r: 6, fill: '#fff', stroke: '#8A4B12', 'stroke-width': 2 }) + tag('circle', { cx: x, cy: 160, r: 1.8, fill: '#8A4B12' }); });
    [288, 306, 324].forEach(function (x) { o += tag('circle', { cx: x, cy: 160, r: 6, fill: '#fff', stroke: '#8A4B12', 'stroke-width': 2 }) + tag('path', { d: 'M' + (x - 3.5) + ' 156.5 l7 7 M' + (x + 3.5) + ' 156.5 l-7 7', stroke: '#8A4B12', 'stroke-width': 1.6 }); });
    o += '</g>' + aire(356, 194);
    /* campo magnético: sale por el centro de la bobina y vuelve por fuera */
    var campo = '';
    [[44, 50], [70, 92], [96, 134]].forEach(function (q) {
      var cy = r1(176 + q[1] / 0.75);
      campo += trazo('M' + CX + ' 176 C' + CX + ' ' + cy + ' ' + (CX - q[0]) + ' ' + cy + ' ' + (CX - q[0]) + ' 176', VIO, 1.4 + k, 0.35 + 0.45 * k, '3 5', 'afe-e');
      campo += trazo('M' + CX + ' 176 C' + CX + ' ' + cy + ' ' + (CX + q[0]) + ' ' + cy + ' ' + (CX + q[0]) + ' 176', VIO, 1.4 + k, 0.35 + 0.45 * k, '3 5', 'afe-e');
    });
    emi += emision('campo-b', false, campo);
    /* corrientes inducidas en remolino: tanto más marcadas cuanto más se calienta la capa (músculo) */
    var rem = '';
    C.CAPAS.forEach(function (c) {
      var v = num(ev.calor[c], 0), L = g[c];
      if (v <= 0) return;
      var op = (0.25 + 0.75 * v / 3).toFixed(2), sw = r1(1.2 + 1.6 * v / 3), ry = Math.min(L.h / 2 - 5, c === 'musculo' ? 16 : 9);
      var rxs = c === 'musculo' ? [118, 70] : [96];
      rxs.forEach(function (rx) {
        rem += tag('ellipse', { cx: CX + 40, cy: L.m, rx: rx, ry: ry, fill: 'none', stroke: '#4A2200', 'stroke-width': sw + 2.4, 'stroke-opacity': op });
        rem += tag('ellipse', { cx: CX + 40, cy: L.m, rx: rx, ry: ry, fill: 'none', stroke: AMAR, 'stroke-width': sw, 'stroke-opacity': op, 'stroke-dasharray': '14 6', 'class': 'afe-e' });
        var xa = CX + 40, yb = L.m + ry, yt = L.m - ry;
        rem += tag('path', { d: 'M' + (xa + 6) + ' ' + r1(yb) + ' l-11 -5.5 v11 z', fill: AMAR, stroke: '#4A2200', 'stroke-width': 1.2, 'fill-opacity': op, 'stroke-opacity': op });
        rem += tag('path', { d: 'M' + (xa - 6) + ' ' + r1(yt) + ' l11 -5.5 v11 z', fill: AMAR, stroke: '#4A2200', 'stroke-width': 1.2, 'fill-opacity': op, 'stroke-opacity': op });
      });
    });
    emi += emision('corrientes', false, rem);
    o += pul ? '<g class="afe-pulso">' + emi + '</g>' : emi;
    o += txt(X1 - 6, g.musculo.y + 18, 'corrientes inducidas', { fs: 16, a: 'end', c: '#7A3B00', b: true });
    return { o: o, zona: [170, 350] };
  }

  /* ---------- microondas ---------- */
  function microondas(id, s, g, ev, k) {
    var o = '', dist = cl(num(s.distanciaCm, 8), 0, 20), sep = r1(dist * 4), cara = PIEL - sep, mhz = +s.mhz === 915 ? 915 : 2450;
    var lam = mhz === 915 ? 32 : 12;
    var alc = mhz === 915 ? g.tendon.y + g.tendon.h * 0.6 : g.musculo.y + g.musculo.h * 0.4;
    var med = 84 + sep / 2;
    if (k > 0) {
      var op = k * (1 - sep / 170);
      var poli = (CX - 84) + ',' + r1(cara) + ' ' + (CX + 84) + ',' + r1(cara) + ' ' + r1(CX + med) + ',' + PIEL + ' ' + r1(CX + med) + ',' + r1(alc) + ' ' + r1(CX - med) + ',' + r1(alc) + ' ' + r1(CX - med) + ',' + PIEL;
      o += '<defs><clipPath id="' + id + 'haz"><polygon points="' + poli + '"/></clipPath>' +
        '<linearGradient id="' + id + 'fade" x1="0" y1="' + r1(cara) + '" x2="0" y2="' + r1(alc) + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F5A623" stop-opacity="' + (0.25 + 0.4 * op).toFixed(2) + '"/>' +
        '<stop offset="' + ((PIEL - cara) / Math.max(1, alc - cara)).toFixed(2) + '" stop-color="#F5A623" stop-opacity="' + (0.15 + 0.35 * op).toFixed(2) + '"/><stop offset="1" stop-color="#F5A623" stop-opacity="0"/></linearGradient>' +
        '<mask id="' + id + 'mk" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><rect x="0" y="' + r1(cara - 40) + '" width="' + W + '" height="' + r1(alc - cara + 40) + '" fill="url(#' + id + 'mkg)"/></mask>' +
        '<linearGradient id="' + id + 'mkg" x1="0" y1="' + r1(cara - 40) + '" x2="0" y2="' + r1(alc) + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="' + ((PIEL - cara + 40) / Math.max(1, alc - cara + 40)).toFixed(2) + '" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';
      var frentes = '';
      for (var y = cara - lam; y < alc + lam; y += lam) frentes += trazo('M' + r1(CX - 130) + ' ' + r1(y) + ' Q' + CX + ' ' + r1(y + 10) + ' ' + r1(CX + 130) + ' ' + r1(y), '#B85C00', 1.4 + 1.6 * k, 0.35 + 0.6 * k);
      o += '<g' + at({ 'data-pieza': 'haz', 'data-alcance': alc - PIEL, 'data-onda': lam }) + '>' +
        tag('polygon', { points: poli, fill: 'url(#' + id + 'fade)' }) +
        '<g clip-path="url(#' + id + 'haz)" mask="url(#' + id + 'mk)"><g class="afe-onda ' + (mhz === 915 ? 'l' : 'c') + '">' + frentes + '</g></g>' +
        trazo('M' + r1(CX - med + 6) + ' ' + r1(alc) + ' H' + (X1 - 4), '#6B3600', 2, 0.9, '6 4') + '</g>';
      o += txt(X1 - 6, r1(alc - 5), 'alcance', { fs: 16, a: 'end', c: '#6B3600', b: true });
    }
    /* reflector (cabezal) y cable */
    o += brazo(CX, Math.min(92, cara - 26), cara - 26);
    o += '<g data-pieza="reflector">' + tag('path', { d: 'M' + (CX - 84) + ' ' + r1(cara) + ' L' + (CX - 44) + ' ' + r1(cara - 28) + ' H' + (CX + 44) + ' L' + (CX + 84) + ' ' + r1(cara) + ' Z', fill: '#3E4766', stroke: '#1F2540', 'stroke-width': 1.5 }) +
      tag('path', { d: 'M' + (CX - 72) + ' ' + r1(cara - 2) + ' Q' + CX + ' ' + r1(cara - 40) + ' ' + (CX + 72) + ' ' + r1(cara - 2), fill: 'none', stroke: '#E3E7EF', 'stroke-width': 3 }) +
      tag('circle', { cx: CX, cy: r1(cara - 10), r: 3.5, fill: '#F5A623' }) + '</g>';
    o += txt(CX - 92, r1(cara - 8), 'reflector', { fs: 17, b: true, a: 'end' });
    /* cota de la separación aire-piel */
    var aviso = ev.alertas.some(function (a) { return a.id === 'distancia'; }) ? 'cerca' : (ev.alertas.some(function (a) { return a.id === 'distancia-lejos'; }) ? 'lejos' : 'bien');
    var col = aviso === 'cerca' ? '#B3261E' : (aviso === 'lejos' ? '#A35F00' : INK), xc = 404;
    o += '<g' + at({ 'data-pieza': 'cota', 'data-sep': sep, 'data-aviso': aviso }) + '>' +
      trazo('M' + (CX + 86) + ' ' + r1(cara) + ' H' + (xc + 6), MUTED, 1, 0.8, '3 3') +
      (sep > 0 ? trazo('M' + xc + ' ' + r1(cara) + ' V' + PIEL, col, 2, 1) : '') +
      trazo('M' + (xc - 6) + ' ' + r1(cara) + ' h12 M' + (xc - 6) + ' ' + PIEL + ' h12', col, 2, 1) +
      txt(xc + 10, r1(sep < 24 ? cara - 6 : cara + sep / 2 + 6), dist + ' cm', { fs: 18, b: true, c: col }) + '</g>';
    return { o: o, zona: [r1(CX - med), r1(CX + med)] };
  }

  /* ---------- tecarterapia ---------- */
  function tecar(id, s, g, k) {
    var o = '', res = s.metodo === 'resistivo', rango = PROFUNDIDAD[s.rango] ? s.rango : 'intermedio';
    var yr = g.base + 3, alc = PROFUNDIDAD[rango] + (res ? 0.1 : 0);
    var prof = r1((yr - PIEL) * alc);
    /* circuito: generador, cables, pieza de mano y placa de retorno */
    o += '<g data-pieza="circuito">' + trazo('M' + CX + ' 110 V102 H392 M462 136 V' + (yr + 12) + ' H420', '#1F2540', 3, 1) +
      tag('rect', { x: 392, y: 92, width: 80, height: 44, rx: 8, fill: '#EEF0F6', stroke: '#1F2540', 'stroke-width': 1.5 }) +
      txt(432, 113, 'generador', { fs: 15, a: 'middle', b: true, halo: false }) + txt(432, 130, '~', { fs: 18, a: 'middle', b: true, halo: false }) + '</g>';
    if (k > 0) o += trazo('M' + CX + ' 110 V102 H392 M462 136 V' + (yr + 12) + ' H420', '#F5D76E', 2, 0.9, '6 10', 'afe-e');
    o += '<g data-pieza="placa-retorno">' + tag('rect', { x: 100, y: g.base, width: 320, height: 3, fill: '#EAF4FB' }) +
      tag('rect', { x: 110, y: yr, width: 310, height: 24, rx: 5, fill: '#3E4766', stroke: '#1F2540', 'stroke-width': 1.5 }) +
      txt(265, yr + 17, 'placa de retorno', { fs: 15, a: 'middle', c: '#fff', b: true, halo: false }) + '</g>';
    /* corriente por el tejido, de la pieza a la placa; se apaga antes cuanto más alta la frecuencia */
    if (k > 0) {
      var op = 0.45 + 0.55 * k, sw = 1.6 + 2 * k;
      o += '<defs><linearGradient id="' + id + 'cor" x1="0" y1="' + PIEL + '" x2="0" y2="' + yr + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + TEAL + '" stop-opacity="1"/>' +
        '<stop offset="' + alc.toFixed(2) + '" stop-color="' + TEAL + '" stop-opacity="0.8"/><stop offset="' + Math.min(1, alc + 0.12).toFixed(2) + '" stop-color="' + TEAL + '" stop-opacity="0.15"/><stop offset="1" stop-color="' + TEAL + '" stop-opacity="0.15"/></linearGradient></defs>';
      var lin = '';
      [[225, 130], [243, 195], [260, 260], [277, 325], [295, 390]].forEach(function (q) {
        lin += trazo('M' + q[0] + ' ' + PIEL + ' L' + q[1] + ' ' + yr, 'url(#' + id + 'cor)', sw, op, '10 5', 'afe-e');
      });
      o += '<g' + at({ 'data-pieza': 'corriente', 'data-alcance': prof }) + '>' + lin + '</g>';
    }
    /* pieza de mano en contacto, con crema */
    o += '<g data-pieza="crema">' + tag('rect', { x: 200, y: 194, width: 120, height: 6, rx: 3, fill: '#F4FAFF', stroke: '#8FB2D6', 'stroke-width': 1 }) + '</g>';
    o += txt(326, 198, 'crema', { fs: 16, c: '#2F5E8C', b: true });
    o += '<g data-pieza="pieza-mano">' + tag('rect', { x: CX - 16, y: 110, width: 32, height: 70, rx: 12, fill: '#5C6680', stroke: '#1F2540', 'stroke-width': 1.5 }) +
      tag('rect', { x: CX - 45, y: 176, width: 90, height: 18, rx: 6, fill: res ? '#B7C0CF' : '#8C96A8', stroke: '#1F2540', 'stroke-width': 1.5 });
    if (!res) o += '<g data-pieza="aislante">' + tag('rect', { x: CX - 43, y: 187, width: 86, height: 7, rx: 3, fill: '#F2C94C', stroke: '#9A7A12', 'stroke-width': 1 }) + '</g>';
    else o += tag('path', { d: 'M' + (CX - 36) + ' 181 H' + (CX + 10), stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' });
    o += '</g>';
    o += txt(CX - 26, 128, 'pieza de mano', { fs: 17, a: 'end' }) +
      txt(CX - 26, 150, res ? 'resistiva: metal' : 'capacitiva: aislada', { fs: 17, a: 'end', b: true, c: res ? '#3E4766' : '#7A5A00' }) +
      txt(CX - 26, 170, res ? 'sin aislar' : '(capa amarilla)', { fs: 16, a: 'end', c: MUTED });
    return { o: o, zona: [200, 320] };
  }

  /* ---------- contextos y consecuencias ---------- */
  function gotas(g, zona, tecarZona) {
    var o = '<g data-pieza="gotas">';
    for (var x = 58; x <= 424; x += 41) {
      if (tecarZona && x > tecarZona[0] - 8 && x < tecarZona[1] + 8) continue;
      o += tag('path', { d: 'M' + x + ' ' + (PIEL - 11) + ' Q' + (x + 5) + ' ' + (PIEL - 3) + ' ' + x + ' ' + (PIEL - 1) + ' Q' + (x - 5) + ' ' + (PIEL - 3) + ' ' + x + ' ' + (PIEL - 11) + ' Z', fill: '#4FA3E0', stroke: '#1E6BA8', 'stroke-width': 1 });
    }
    return o + '</g>';
  }
  function metal(g, emite, k) {
    var y = g.hueso.y, o = '';
    if (emite) {
      /* el metal concentra la energía: punto caliente y flechas que convergen */
      var fl = '';
      [[318, -20], [402, -20], [438, 2], [438, 34]].forEach(function (q) {
        var x2 = 360 + (q[0] - 360) * 0.55, y2 = y + 14 + q[1] * 0.45;
        fl += tag('path', { d: 'M' + q[0] + ' ' + r1(y + q[1]) + ' L' + r1(x2) + ' ' + r1(y2), stroke: '#5A1A00', 'stroke-width': 2, 'stroke-linecap': 'round' }) +
          tag('circle', { cx: r1(x2), cy: r1(y2), r: 2.6, fill: '#5A1A00' });
      });
      o += '<g data-pieza="concentracion">' + tag('ellipse', { cx: 360, cy: y + 14, rx: 80, ry: 30, fill: 'url(#ID-brillo)', 'fill-opacity': (0.6 + 0.4 * k).toFixed(2) }) + fl + '</g>';
    }
    o += '<g data-pieza="metal">' + tag('rect', { x: 304, y: y + 7, width: 112, height: 11, rx: 4, fill: '#9AA3AD', stroke: '#222', 'stroke-width': 1.5 });
    [322, 360, 398].forEach(function (x) { o += tag('rect', { x: x - 2.5, y: y + 16, width: 5, height: 16, fill: '#7D8790', stroke: '#222', 'stroke-width': 1 }); });
    return o + '</g>' + txt(298, y + 20, 'metal', { fs: 17, b: true, a: 'end' });
  }
  function quemaduras(ev, g, zona) {
    var o = '', ids = ev.alertas.map(function (a) { return a.id; }), hay = function (x) { return ids.indexOf(x) > -1; };
    if (ev.paciente.piel === 'quemadura') {
      var enMetal = hay('metal'), enGrasa = hay('grasa-obeso');
      var enPiel = hay('piel-humeda') || hay('distancia') || hay('sensacion-quema') || hay('sensibilidad') || !(enMetal || enGrasa);
      if (enMetal) o += '<g data-pieza="quemadura" data-donde="metal">' + tag('ellipse', { cx: 360, cy: g.hueso.y + 14, rx: 74, ry: 26, fill: 'none', stroke: QUEMA, 'stroke-width': 3.5, 'stroke-dasharray': '8 5' }) +
        txt(360, g.hueso.y + 46, 'QUEMADURA', { fs: 16, b: true, a: 'middle', c: QUEMA }) + '</g>';
      if (enGrasa) o += '<g data-pieza="quemadura" data-donde="grasa">' + tag('rect', { x: zona[0] + 2, y: g.grasa.y + 3, width: zona[1] - zona[0] - 4, height: g.grasa.h - 6, fill: '#7A0000', 'fill-opacity': 0.18, stroke: QUEMA, 'stroke-width': 3.5, 'stroke-dasharray': '9 5' }) +
        txt(X1 - 6, g.grasa.y + g.grasa.h - 8, 'QUEMADURA', { fs: 16, b: true, a: 'end', c: QUEMA }) + '</g>';
      if (enPiel) o += '<g data-pieza="quemadura" data-donde="piel">' + tag('rect', { x: zona[0] + 2, y: PIEL + 2, width: zona[1] - zona[0] - 4, height: 26, fill: '#7A0000', 'fill-opacity': 0.22, stroke: QUEMA, 'stroke-width': 3.5, 'stroke-dasharray': '9 5' }) +
        txt(X1 - 6, PIEL + 22, 'QUEMADURA', { fs: 17, b: true, a: 'end', c: QUEMA }) + '</g>';
    } else if (ev.paciente.piel === 'eritema leve') {
      o += '<g data-pieza="eritema">' + tag('rect', { x: zona[0] + 2, y: PIEL + 1, width: zona[1] - zona[0] - 4, height: 28, rx: 10, fill: '#E8505B', 'fill-opacity': 0.35 }) +
        txt(X1 - 6, PIEL + 21, 'eritema leve', { fs: 17, b: true, a: 'end', c: '#8E1F28' }) + '</g>';
    }
    return o;
  }

  /* Icono de emisión: onda seguida o trenes con pausas. */
  function icono(pul) {
    var x = 384, y = 46, d = 'M' + x + ' ' + y;
    for (var i = 0; i < 12; i++) {
      var on = !pul || (i % 6) < 2, x2 = x + (i + 1) * 7;
      d += on ? ' q1.75 -9 3.5 0 t3.5 0' : ' H' + x2;
    }
    return '<g aria-hidden="true">' + tag('rect', { x: 378, y: 32, width: 96, height: 28, rx: 6, fill: '#F4F0F6', stroke: ACC, 'stroke-width': 1.2 }) +
      tag('path', { d: d, fill: 'none', stroke: ACC, 'stroke-width': 2 }) + '</g>';
  }

  /* ---------- dibujo completo ---------- */
  function svg(p, ev, pre) {
    var s = C.sesion(p), id = (pre || 'afe') + '-', g = capas(!!s.obeso);
    var esOC = s.agente === 'ondacorta', esMO = s.agente === 'microondas', esTE = s.agente === 'tecar';
    var pul = esOC && s.emision === 'pulsada';
    var dosis = cl(Math.round(num(s.dosis, 0)), 0, 4), pot = cl(num(s.potenciaW, 0), 0, 9999);
    var k = esOC ? dosis / 4 : cl(pot / (esMO ? 300 : 450), 0, 1);
    var emite = k > 0;
    var t1, t2, cap, config, desc;
    if (esOC) {
      var ind = s.metodo === 'inductivo';
      t1 = 'Onda corta ' + (ind ? 'inductiva' : 'capacitiva' + ' · ' + s.colocacion);
      t2 = 'Emisión ' + s.emision + ' · dosis ' + (ROMANO[dosis] || '0');
      cap = ind ? 'Bobina: campo magnético → corrientes inducidas' :
        (s.colocacion === 'longitudinal' ? 'Placas en los extremos: campo a lo largo de las capas' :
          (s.colocacion === 'coplanar' ? 'Placas del mismo lado: campo superficial' : 'Placas enfrentadas: el campo cruza todas las capas'));
      config = 'ondacorta-' + (ind ? 'inductivo' : 'capacitivo-' + s.colocacion) + '-' + s.emision;
      desc = ind ? 'bobina en un tambor separado de la piel; campo magnético que entra en el tejido y corrientes inducidas en remolino, sobre todo en el músculo' :
        (s.colocacion === 'longitudinal' ? 'dos placas en los extremos del segmento, separadas por aire; el campo eléctrico corre a lo largo de las capas' :
          (s.colocacion === 'coplanar' ? 'dos placas del mismo lado, separadas por aire; el campo eléctrico va de una a otra por las capas superficiales' :
            'dos placas enfrentadas a ambos lados, separadas de la piel por aire; el campo eléctrico cruza todas las capas'));
      desc += pul ? '; emisión pulsada, en trenes con pausas' : '; emisión continua';
    } else if (esMO) {
      var mhz = +s.mhz === 915 ? 915 : 2450, dist = cl(num(s.distanciaCm, 8), 0, 20);
      t1 = 'Microondas · ' + mhz + ' MHz';
      t2 = 'Distancia ' + dist + ' cm · ' + pot + ' W';
      cap = 'Un reflector separado de la piel: haz dirigido';
      config = 'microondas-' + mhz;
      desc = 'un reflector a ' + dist + ' cm de la piel dirige el haz; a ' + mhz + ' MHz ' + (mhz === 915 ? 'llega más hondo, hasta el músculo' : 'se queda en los tejidos próximos a la piel');
    } else {
      var res = s.metodo === 'resistivo', rg = RANGO[s.rango] ? s.rango : 'intermedio';
      t1 = 'Tecarterapia · electrodo ' + (res ? 'resistivo' : 'capacitivo');
      t2 = RANGO[rg] + ' · ' + pot + ' W';
      cap = 'Circuito cerrado: pieza de mano → tejido → placa';
      config = 'tecar-' + s.metodo + '-' + rg;
      desc = 'pieza de mano ' + (res ? 'resistiva, de metal sin aislar,' : 'capacitiva, aislada,') + ' en contacto con crema y placa de retorno: circuito cerrado; a ' + RANGO[rg] + ' la corriente ' +
        (rg === 'profundo' ? 'llega más hondo' : (rg === 'superficial' ? 'se queda más superficial' : 'llega a una profundidad intermedia'));
    }
    if (!emite) { cap = 'Sin emisión: potencia 0 W'; desc += '; sin emisión'; }

    var A = esOC ? (s.metodo === 'inductivo' ? inductiva(s, g, ev, k, pul) : capacitiva(s, g, k, pul)) : (esMO ? microondas(id, s, g, ev, k) : tecar(id, s, g, k));
    var aria = t1 + ', ' + t2 + '. ' + desc.charAt(0).toUpperCase() + desc.slice(1) + '. Calor por capa: ' +
      C.CAPAS.map(function (c) { return CAPA[c].nombre + ' ' + palabra(num(ev.calor[c], 0)); }).join(', ') + '.';
    var extra = [];
    if (s.obeso) extra.push('capa de grasa más gruesa por obesidad');
    if (s.pielHumeda) extra.push('gotas de agua en la piel');
    if (s.metal) extra.push('metal en la zona' + (emite ? ', donde se concentra la energía' : ''));
    if (ev.paciente.piel === 'quemadura') extra.push('quemadura');
    else if (ev.paciente.piel === 'eritema leve') extra.push('eritema leve en la piel');
    if (extra.length) aria += ' ' + extra.join('; ').replace(/^./, function (c) { return c.toUpperCase(); }) + '.';

    var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" class="afe"' + at({ 'data-config': config, 'data-emision': esOC ? s.emision : 'continua', 'data-intensidad': k.toFixed(2) }) +
      ' aria-label="' + aria.replace(/"/g, '&quot;') + '">';
    o += defs(id) + tag('rect', { width: W, height: H, fill: '#fff' });
    o += txt(14, 26, t1, { fs: 21, b: true, halo: false });
    o += txt(14, 52, t2, { fs: 18, c: MUTED, halo: false });
    if (esOC) o += icono(pul);
    o += txt(14, 82, cap, { fs: 17, i: true, b: !emite, c: emite ? ACC : '#B3261E', halo: false });
    o += tejido(id, g, ev, s.obeso);
    
    o += A.o.replace(/#ID-/g, '#' + id);
    if (s.metal) o += metal(g, emite, k).replace(/#ID-/g, '#' + id);
    if (s.pielHumeda) o += gotas(g, A.zona, esTE ? [204, 364] : null) + txt(W / 2, H - 36, 'Gotas azules: agua sobre la piel (piel húmeda)', { fs: 16, b: true, a: 'middle', c: '#1E6BA8' });
    o += quemaduras(ev, g, A.zona);
    o += rotulosCapas(g, ev);
    if (s.obeso) o += txt(52, g.grasa.m + 31, '(obesidad: más grasa)', { fs: 16, c: '#6B4E00', b: true });
    o += txt(W / 2, H - 10, 'Modelo didáctico: muestra tendencias, no temperaturas', { fs: 15, i: true, a: 'middle', c: MUTED, halo: false });
    return o + '</svg>';
  }

  var CSS =
    '.afe .afe-e{animation:afe-vaiven 1.3s ease-in-out infinite alternate}' +
    '@keyframes afe-vaiven{to{stroke-dashoffset:-15}}' +
    '.afe .afe-pulso{animation:afe-pulso 1.6s linear infinite}' +
    '@keyframes afe-pulso{0%,30%{opacity:1}36%,94%{opacity:.2}100%{opacity:1}}' +
    '.afe .afe-onda.c{animation:afe-baja-c .9s linear infinite}.afe .afe-onda.l{animation:afe-baja-l 1.5s linear infinite}' +
    '@keyframes afe-baja-c{to{transform:translateY(12px)}}@keyframes afe-baja-l{to{transform:translateY(32px)}}' +
    '@media (prefers-reduced-motion: reduce){.afe *{animation: none!important}}';

  return { svg: svg, palabra: palabra, CSS: CSS };
})();
if (typeof module !== 'undefined') module.exports = AFEsquemas;
