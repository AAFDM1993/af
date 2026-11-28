/* ===== ESQUEMAS VISUALES DE «TIEMPOS DE RECUPERACIÓN» =====
 * Dibujos didácticos (SVG) de cada tejido de TISSUES (js/tiempos.js) en cada fase de curación.
 * Todos los textos, plazos y cifras se leen de TISSUES: los rótulos son fragmentos literales
 * del texto de cada fase (o de la descripción/nota del tejido) y se descartan si no aparecen.
 *
 * Uso en navegador (cargar después de js/tiempos.js):
 *   const h = TiemposEsquemas.render(contenedor, 'musculo');  ...  h.destroy();
 * Funciones puras (Node): TiemposEsquemas.svg(id, fase, datos, prefijo), .marcas(id, fase, datos)
 */
(function () {
  'use strict';

  /* ---------- paleta ---------- */
  const C = {
    navy: '#1b2a57', navy2: '#14213f', blue: '#33498c', light: '#e6eaf5', white: '#ffffff', mute: '#55617f',
    cell: '#eef1f9', nuc: '#33498c',
    blood: '#a8322d', bloodL: '#e7a19b', clot: '#7a2b27', infl: '#c62828',
    muscle: '#b88a86', muscleD: '#8c5f5b', muscleP: '#dcc6c2',
    col: '#f1e8d4', colD: '#b4a07a', colL: '#f8f3e8',
    bone: '#ede4cc', boneD: '#bba982', bone2: '#e2d4b0', marrow: '#ead3a6', perio: '#a48a63',
    cart: '#d6e3eb', cartD: '#8aa2b4', fibro: '#e8dcc4', fibroD: '#a99368',
    skinE: '#d4a283', skinED: '#a8785c', skinD: '#f3e2d6', fat: '#f4e7b8', fatD: '#d3c088', gran: '#e8c0b6',
    ax: '#e2cc85', axD: '#9c8748', mye: '#f8f4ea', myeD: '#b2a47f', soma: '#ece1c4', water: '#b9c6e3'
  };
  const W = 800, H = 500;
  const DX1 = 532, DY0 = 76, DY1 = 378; // zona del dibujo (izquierda) y límites verticales
  const LX = 560;                       // columna de rótulos
  const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

  /* ---------- utilidades puras ---------- */
  const n = v => String(Math.round(v * 10) / 10);
  function el(tag, a, inner) {
    let s = '<' + tag;
    for (const k in a) {
      const v = a[k];
      if (v === null || v === false) continue;
      s += ' ' + k + '="' + (typeof v === 'number' ? n(v) : v) + '"';
    }
    return inner === undefined ? s + '/>' : s + '>' + inner + '</' + tag + '>';
  }
  function d(s, ...v) { let o = s[0]; v.forEach((x, i) => { o += (typeof x === 'number' ? n(x) : x) + s[i + 1]; }); return o; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function plano(s) {
    return String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  }
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rad = a => a * Math.PI / 180;

  /* ---------- primitivas de dibujo ---------- */
  function rbc(x, y, r) {
    r = r || 5;
    return el('ellipse', { cx: x, cy: y, rx: r, ry: r * 0.78, fill: C.blood }) +
      el('ellipse', { cx: x, cy: y, rx: r * 0.45, ry: r * 0.32, fill: C.bloodL, opacity: 0.75 });
  }
  function plaq(x, y) { return el('ellipse', { cx: x, cy: y, rx: 2.2, ry: 1.5, fill: '#c46a62' }); }
  function scatter(cx, cy, rx, ry, count, seed, fn) {
    const r = rng(seed); let o = '';
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2, k = Math.sqrt(r());
      o += fn(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, r, i);
    }
    return o;
  }
  function neutro(x, y) {
    return el('circle', { cx: x, cy: y, r: 9, fill: C.cell, stroke: C.blue, 'stroke-width': 1.5 }) +
      el('path', { d: d`M${x - 4} ${y + 2}L${x} ${y - 2}L${x + 4} ${y + 2}`, fill: 'none', stroke: C.nuc, 'stroke-width': 1.6 }) +
      el('circle', { cx: x - 4, cy: y + 2, r: 2.4, fill: C.nuc }) + el('circle', { cx: x, cy: y - 2.5, r: 2.4, fill: C.nuc }) +
      el('circle', { cx: x + 4, cy: y + 2, r: 2.4, fill: C.nuc });
  }
  function macro(x, y, s, fill) {
    s = s || 1;
    const p = (dx, dy) => n(x + dx * s) + ' ' + n(y + dy * s);
    return el('path', {
      d: 'M' + p(-15, 0) + 'C' + p(-17, -12) + ' ' + p(-3, -17) + ' ' + p(6, -12) + 'C' + p(17, -10) + ' ' + p(18, 4) + ' ' + p(11, 10) +
        'C' + p(4, 17) + ' ' + p(-12, 15) + ' ' + p(-15, 0) + 'Z', fill: fill || '#dfe4f3', stroke: C.blue, 'stroke-width': 1.5
    }) +
      el('path', { d: 'M' + p(-6, -4) + 'C' + p(-2, -9) + ' ' + p(6, -6) + ' ' + p(4, 0) + 'C' + p(2, 5) + ' ' + p(-7, 5) + ' ' + p(-6, -4) + 'Z', fill: C.nuc }) +
      el('circle', { cx: x + 8 * s, cy: y + 4 * s, r: 2.2 * s, fill: C.white, stroke: C.blue, 'stroke-width': 0.8 });
  }
  function fibro(x, y, ang, len, fill) {
    len = len || 26;
    return el('g', { transform: d`rotate(${ang} ${x} ${y})` },
      el('path', { d: d`M${x - len / 2} ${y}Q${x} ${y - 5.5} ${x + len / 2} ${y}Q${x} ${y + 5.5} ${x - len / 2} ${y}Z`, fill: fill || C.cell, stroke: C.blue, 'stroke-width': 1.2 }) +
      el('ellipse', { cx: x, cy: y, rx: 4.2, ry: 2.2, fill: C.nuc }));
  }
  function mesen(x, y) {
    let o = '';
    [20, 95, 170, 245, 315].forEach((a, i) => {
      const l = 9 + (i % 2) * 3;
      o += el('line', { x1: x, y1: y, x2: x + Math.cos(rad(a)) * l, y2: y + Math.sin(rad(a)) * l, stroke: C.blue, 'stroke-width': 1.6, 'stroke-linecap': 'round' });
    });
    return o + el('circle', { cx: x, cy: y, r: 6, fill: C.cell, stroke: C.blue, 'stroke-width': 1.4 }) + el('circle', { cx: x, cy: y, r: 2.6, fill: C.nuc });
  }
  function celula(x, y, r) {
    r = r || 5;
    return el('circle', { cx: x, cy: y, r: r, fill: C.cell, stroke: C.blue, 'stroke-width': 1.2 }) + el('circle', { cx: x, cy: y, r: r * 0.45, fill: C.nuc });
  }
  function condro(x, y, r) {
    r = r || 5;
    return el('circle', { cx: x, cy: y, r: r, fill: '#f5f8fb', stroke: C.cartD, 'stroke-width': 1 }) +
      el('circle', { cx: x, cy: y, r: r * 0.62, fill: '#c9d4e8', stroke: C.blue, 'stroke-width': 0.8 }) + el('circle', { cx: x, cy: y, r: r * 0.27, fill: C.nuc });
  }
  function osteob(x, y) {
    return el('rect', { x: x - 5, y: y - 4, width: 10, height: 8, rx: 2, fill: C.cell, stroke: C.blue, 'stroke-width': 1.1 }) + el('circle', { cx: x, cy: y, r: 2, fill: C.nuc });
  }
  function osteoc(x, y) {
    return el('ellipse', { cx: x, cy: y, rx: 19, ry: 9, fill: '#d8ddf0', stroke: C.blue, 'stroke-width': 1.4 }) +
      [-10, -3.5, 3.5, 10].map(dx => el('circle', { cx: x + dx, cy: y, r: 2.4, fill: C.nuc })).join('');
  }
  function vaso(path, w) {
    w = w || 4;
    return el('path', { d: path, fill: 'none', stroke: C.blood, 'stroke-width': w, 'stroke-linecap': 'round' }) +
      el('path', { d: path, fill: 'none', stroke: C.bloodL, 'stroke-width': w * 0.3, 'stroke-linecap': 'round', opacity: 0.8 });
  }
  function squig(x, y, len, ang, color, w) {
    const h = len / 2, a = 2.2;
    return el('path', {
      d: d`M${x - h} ${y}q${len / 4} ${-a * 2} ${len / 2} 0t${len / 2} 0`, transform: d`rotate(${ang} ${x} ${y})`,
      fill: 'none', stroke: color || C.colD, 'stroke-width': w || 1.4, 'stroke-linecap': 'round'
    });
  }
  function onda(x1, x2, y, amp, per, color, w, extra) {
    let p = d`M${x1} ${y}`, x = x1, up = true;
    while (x < x2 - 0.1) {
      const nx = Math.min(x + per / 2, x2);
      p += d`Q${(x + nx) / 2} ${y + (up ? -amp : amp)} ${nx} ${y}`;
      x = nx; up = !up;
    }
    return el('path', Object.assign({ d: p, fill: 'none', stroke: color, 'stroke-width': w || 1.4, 'stroke-linecap': 'round' }, extra || {}));
  }
  function flecha(x1, y1, x2, y2, color, w, cls) {
    color = color || C.navy; w = w || 3;
    const a = Math.atan2(y2 - y1, x2 - x1), L = 5 + w * 2.2, b = 3 + w * 1.3;
    const bx = x2 - Math.cos(a) * L, by = y2 - Math.sin(a) * L;
    const pts = [x2, y2, bx + Math.sin(a) * b, by - Math.cos(a) * b, bx - Math.sin(a) * b, by + Math.cos(a) * b];
    return el('line', { x1: x1, y1: y1, x2: bx, y2: by, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', class: cls || null }) +
      el('polygon', { points: pts.map(n).join(' '), fill: color });
  }
  function halo(u, cx, cy, rx, ry) { return el('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: `url(#${u}halo)`, class: 'te-pulse' }); }
  function poly(pts, a) { return el('polygon', Object.assign({ points: pts.map(n).join(' ') }, a)); }
  function arco(cx, cy, r, a0, a1) {
    const p = a => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
    const s = p(a0), e = p(a1), large = Math.abs(a1 - a0) > 180 ? 1 : 0, sw = a1 > a0 ? 1 : 0;
    return d`M${s[0]} ${s[1]}A${r} ${r} 0 ${large} ${sw} ${e[0]} ${e[1]}`;
  }

  /* ---------- dibujos por tejido ----------
   * Cada función recibe (fase, prefijo) y devuelve { g: '<svg interno>', m: [[texto, x, y], ...] }.
   * Cada texto de m debe aparecer literalmente en el cuerpo de esa fase (o en desc/nota del tejido). */

  function musculo(f, u) {
    let g = '';
    const m = [], ys = [112, 148, 184, 220, 256, 292], x0 = 40, x1 = 520;
    const fibra = (xa, xb, y, h, pat) => el('rect', { x: xa, y: y, width: Math.max(6, xb - xa), height: h, rx: h / 2, fill: `url(#${u}${pat || 'str'})`, stroke: C.muscleD, 'stroke-width': 1.2 }) +
      el('line', { x1: xa + h / 2, y1: y + 7, x2: Math.max(xa + h / 2, xb - h / 2), y2: y + 7, stroke: '#fff', opacity: 0.3, 'stroke-width': 3, 'stroke-linecap': 'round' });
    g += el('rect', { x: x0 - 8, y: 104, width: x1 - x0 + 16, height: 226, rx: 22, fill: C.colL, stroke: C.muscleD, 'stroke-width': 2 });
    if (f === 0) {
      const r = rng(11), ends = [];
      g += halo(u, 266, 217, 105, 130);
      ys.forEach(y => { const a = 218 + r() * 24, b = 298 + r() * 24; ends.push(a); g += fibra(x0, a, y, 30) + fibra(b, x1, y, 30); });
      g += vaso(d`M${x0} 181L214 181`, 4) + vaso(d`M330 181L${x1} 181`, 4);
      g += el('ellipse', { cx: 266, cy: 217, rx: 58, ry: 108, fill: C.blood, opacity: 0.22 });
      g += scatter(266, 217, 46, 96, 30, 5, (x, y) => rbc(x, y, 5));
      g += neutro(242, 140) + neutro(292, 300) + neutro(286, 160) + neutro(248, 272);
      g += macro(270, 220, 1) + macro(232, 312, 0.85);
      m.push(['Rotura de fibras musculares', ends[0], 127], ['hematoma intramuscular', 262, 240], ['Infiltración de neutrófilos', 292, 300], ['macrófagos M1', 274, 214]);
    } else if (f === 1) {
      const r = rng(7), A = [], B = [];
      g += el('rect', { x: 222, y: 108, width: 90, height: 218, rx: 30, fill: C.col });
      g += scatter(267, 217, 40, 100, 38, 3, (x, y, rr) => squig(x, y, 14, rr() * 180));
      ys.forEach(y => { const a = 236 + r() * 10, b = 288 + r() * 10; A.push(a); B.push(b); g += fibra(x0, a, y, 30) + fibra(b, x1, y, 30); });
      [0, 2, 4].forEach(k => { g += fibra(A[k] - 6, A[k] + 22, ys[k] + 10, 10, 'strP'); });
      [1, 3, 5].forEach(k => { g += fibra(B[k] - 22, B[k] + 6, ys[k] + 10, 10, 'strP'); });
      [1, 3].forEach(k => { g += celula(A[k] - 4, ys[k] + 24, 5); });
      [0, 4].forEach(k => { g += celula(B[k] + 6, ys[k] + 5, 5); });
      g += vaso(d`M256 104C270 132 246 160 262 196`, 3) + vaso(d`M282 330C266 300 292 276 276 244`, 3);
      g += macro(270, 222, 0.9, '#e9edf8');
      m.push(['células satélite (mioblastos)', A[1] - 4, ys[1] + 24], ['miotubos', A[0] + 16, ys[0] + 15], ['colágeno tipo III (cicatriz provisional)', 262, 290],
        ['Angiogénesis', 262, 190], ['macrófagos M1 → M2', 270, 222]);
    } else {
      g += flecha(200, 90, 52, 90, C.navy, 3, 'te-flow') + flecha(334, 90, 482, 90, C.navy, 3, 'te-flow');
      ys.forEach((y, k) => { g += fibra(x0, x1, y - 1, 33); });
      g += el('rect', { x: 256, y: 106, width: 26, height: 222, rx: 6, fill: C.col, stroke: C.colD, 'stroke-width': 1 });
      for (let y = 112; y < 326; y += 6) g += el('line', { x1: 259, y1: y, x2: 279, y2: y, stroke: C.colD, 'stroke-width': 1.3 });
      m.push(['cicatriz fibrosa', 269, 128], ['colágeno tipo I (más resistente)', 269, 280], ['orientado según las líneas de tensión mecánica', 470, 90], ['hipertrofia', 420, 236]);
    }
    return { g, m };
  }

  function tendon(f, u) {
    let g = '';
    const m = [], b = [0, 42, 14][f], x0 = 64, x1 = 500;
    const outline = d`M${x0} 160L190 160C236 ${160 - b} 316 ${160 - b} 362 160L${x1} 160L${x1} 280L362 280C316 ${280 + b} 236 ${280 + b} 190 280L${x0} 280Z`;
    g += el('path', { d: outline, fill: C.col, stroke: C.colD, 'stroke-width': 2 });
    const ys = [172, 186, 200, 214, 228, 242, 256, 270];
    const teno = (x, y) => el('ellipse', { cx: x, cy: y, rx: 7, ry: 2.2, fill: C.nuc, opacity: 0.85 });
    if (f === 0) {
      g += halo(u, 278, 205, 70, 70);
      ys.forEach((y, k) => {
        if (k < 5) {
          g += onda(x0 + 4, 252 - (k % 2) * 6, y, 2.4, 16, C.colD, 1.6) + onda(300 + (k % 3) * 5, x1 - 4, y, 2.4, 16, C.colD, 1.6);
          const e = 252 - (k % 2) * 6, s = 300 + (k % 3) * 5;
          g += el('path', { d: d`M${e} ${y}l7 -4M${e} ${y}l8 3M${s} ${y}l-7 -4M${s} ${y}l-8 3`, stroke: C.colD, 'stroke-width': 1.2, fill: 'none' });
        } else g += onda(x0 + 4, x1 - 4, y, 2.4, 16, C.colD, 1.6);
      });
      for (let x = 100; x < 480; x += 58) [179, 207, 249].forEach((y, j) => { if (x + j * 20 < 240 || x + j * 20 > 312) g += teno(x + j * 20, y); });
      for (let k = 0; k < 7; k++) g += el('line', { x1: 256 + k * 7, y1: 166, x2: 266 + k * 6, y2: 234, stroke: '#9aa6c8', 'stroke-width': 0.8 }) + el('line', { x1: 256, y1: 172 + k * 9, x2: 302, y2: 168 + k * 10, stroke: '#9aa6c8', 'stroke-width': 0.8 });
      g += el('ellipse', { cx: 278, cy: 205, rx: 26, ry: 32, fill: C.blood, opacity: 0.3 });
      g += scatter(278, 205, 20, 26, 12, 9, (x, y) => rbc(x, y, 4.5));
      g += neutro(262, 186) + macro(294, 218, 0.8);
      m.push(['Rotura parcial o total de fibras de colágeno', 246, 186], ['Hemorragia intratendinosa', 276, 204], ['neutrófilos y macrófagos', 294, 218], ['matriz provisional rica en fibronectina', 300, 170]);
    } else if (f === 1) {
      ys.forEach(y => { g += onda(x0 + 4, 200, y, 2.4, 16, C.colD, 1.6) + onda(352, x1 - 4, y, 2.4, 16, C.colD, 1.6); });
      g += scatter(276, 220, 80, 88, 60, 21, (x, y, rr) => squig(x, y, 16, rr() * 180, C.colD, 1.6));
      g += scatter(276, 220, 70, 80, 16, 4, (x, y) => celula(x, y, 4.5));
      g += vaso(d`M236 312C248 280 228 252 252 222M246 268L226 250`, 3.5) + vaso(d`M318 312C306 272 334 244 306 204M314 250L336 232`, 3.5);
      for (let x = 100; x < 200; x += 40) g += teno(x, 193) + teno(x + 18, 235);
      for (let x = 370; x < 490; x += 40) g += teno(x, 193) + teno(x + 18, 235);
      m.push(['engrosamiento fusiforme del tendón', 276, 121], ['colágeno tipo III', 246, 178], ['Proliferación de tenocitos', 232, 222], ['Vascularización provisional', 306, 206], ['orientación aleatoria', 300, 262]);
    } else {
      g += flecha(58, 220, 16, 220, C.navy, 3.5, 'te-flow') + flecha(506, 220, 546, 220, C.navy, 3.5, 'te-flow');
      ys.forEach((y, k) => {
        const yy = 220 + (y - 220) * 1.12;
        g += onda(x0 + 4, x1 - 4, y, 1.3, 22, C.colD, 1.6);
        if (k > 0 && k < 7) g += onda(214, 340, yy + 7, 1.6, 18, C.colD, 1.2, { opacity: 0.7 });
      });
      for (let x = 100; x < 480; x += 52) g += teno(x, 193) + teno(x + 22, 235) + teno(x + 10, 263);
      m.push(['colágeno tipo I según el eje de tensión mecánica', 300, 200], ['carga mecánica progresiva (mecanotransducción)', 527, 220], ['80% del original a los 6 meses', 200, 270]);
    }
    return { g, m };
  }

  function ligamento(f, u) {
    let g = '';
    const m = [];
    g += el('rect', { x: 30, y: 108, width: 128, height: 234, rx: 34, fill: C.bone, stroke: C.boneD, 'stroke-width': 2 });
    g += el('rect', { x: 404, y: 108, width: 128, height: 234, rx: 34, fill: C.bone, stroke: C.boneD, 'stroke-width': 2 });
    const ys = [198, 209, 220, 231, 242, 253];
    if (f === 0) g += halo(u, 280, 226, 110, 105);
    g += el('rect', { x: 120, y: 190, width: 322, height: 72, rx: 10, fill: C.col, stroke: C.colD, 'stroke-width': 2 });
    if (f === 0) {
      const r = rng(31);
      g += el('ellipse', { cx: 280, cy: 226, rx: 62, ry: 74, fill: C.blood, opacity: 0.22 });
      ys.forEach(y => {
        const a = 256 + r() * 14, b = 292 + r() * 14;
        g += el('line', { x1: 126, y1: y, x2: a, y2: y, stroke: C.colD, 'stroke-width': 1.8 }) + el('line', { x1: b, y1: y, x2: 436, y2: y, stroke: C.colD, 'stroke-width': 1.8 });
        g += el('path', { d: d`M${a} ${y}l6 -3M${b} ${y}l-6 3`, stroke: C.colD, 'stroke-width': 1.3 });
      });
      g += el('rect', { x: 268, y: 192, width: 24, height: 68, fill: C.blood, opacity: 0.35 });
      g += scatter(280, 226, 46, 60, 22, 13, (x, y) => rbc(x, y, 4.5));
      g += scatter(285, 220, 80, 80, 10, 17, (x, y) => el('rect', { x: x - 3, y: y - 3, width: 6, height: 6, transform: d`rotate(45 ${x} ${y})`, fill: C.blue }));
      g += fibro(196, 194, 0, 24) + fibro(364, 258, 0, 24) + flecha(212, 180, 246, 196, C.blue, 2) + flecha(350, 274, 316, 258, C.blue, 2);
      m.push(['Rotura de fibras colágenas y vasos ligamentosos', 262, 209], ['citoquinas pro-inflamatorias (IL-1β, TNF-α)', 320, 160], ['fibroblastos ligamentosos periféricos', 364, 258], ['hematoma articular o periarticular', 286, 292]);
    } else if (f === 1) {
      ys.forEach(y => { g += el('line', { x1: 126, y1: y, x2: 232, y2: y, stroke: C.colD, 'stroke-width': 1.8 }) + el('line', { x1: 328, y1: y, x2: 436, y2: y, stroke: C.colD, 'stroke-width': 1.8 }); });
      g += el('ellipse', { cx: 280, cy: 226, rx: 56, ry: 48, fill: C.col, stroke: C.colD, 'stroke-width': 1.5 });
      g += scatter(280, 226, 44, 36, 30, 41, (x, y, rr) => squig(x, y, 13, rr() * 180, C.colD, 1.4));
      g += scatter(280, 226, 46, 38, 26, 43, (x, y) => el('circle', { cx: x, cy: y, r: 2.4, fill: C.water }));
      g += vaso(d`M262 182C270 200 290 196 294 214`, 3) + vaso(d`M300 272C292 256 310 248 302 236`, 3);
      g += fibro(248, 238, 25, 22) + fibro(316, 224, -20, 22) + fibro(270, 210, 70, 20);
      m.push(['neovascularización', 292, 206], ['colágeno tipo III', 258, 216], ['fibroblastos activados', 248, 238], ['rico en agua y proteoglicanos', 304, 252]);
    } else {
      ys.forEach(y => { g += el('line', { x1: 126, y1: y, x2: 436, y2: y, stroke: C.colD, 'stroke-width': 1.8 }); });
      for (let y = 203; y < 252; y += 11) g += el('line', { x1: 236, y1: y + 0.5, x2: 326, y2: y + 0.5, stroke: C.colD, 'stroke-width': 1, opacity: 0.7 });
      g += el('path', { d: 'M150 186C196 176 230 180 262 188M214 180C222 170 236 168 244 172', fill: 'none', stroke: C.blue, 'stroke-width': 2 });
      g += el('ellipse', { cx: 268, cy: 189, rx: 7, ry: 4, fill: C.light, stroke: C.blue, 'stroke-width': 1.5 }) + el('ellipse', { cx: 249, cy: 172, rx: 6, ry: 3.5, fill: C.light, stroke: C.blue, 'stroke-width': 1.5 });
      m.push(['fibras nerviosas mecanorreceptoras', 249, 172], ['Reorganización del colágeno tipo III → I', 300, 226], ['70–80% de resistencia original al año', 280, 256]);
    }
    return { g, m };
  }

  function hueso(f, u) {
    let g = '';
    const m = [], x0 = 40, x1 = 520, yt = 156, yb = 284, cx = 276;
    const gap = [14, 10, 6, 0][f], bulge = [0, 48, 40, 15][f];
    const callo = (fill, stroke) => el('path', {
      d: d`M176 ${yt + 2}C206 ${yt - bulge} 346 ${yt - bulge} 376 ${yt + 2}ZM176 ${yb - 2}C206 ${yb + bulge} 346 ${yb + bulge} 376 ${yb - 2}Z`,
      fill: fill, stroke: stroke, 'stroke-width': 1.6
    });
    if (f === 0) g += halo(u, cx, 220, 120, 140);
    if (f > 0) g += callo(f === 1 ? C.cart : C.bone2, f === 1 ? C.cartD : C.boneD);
    g += el('rect', { x: x0, y: yt, width: x1 - x0, height: yb - yt, rx: 8, fill: C.bone, stroke: C.boneD, 'stroke-width': 2 });
    g += el('rect', { x: x0 + 6, y: yt + 26, width: x1 - x0 - 12, height: yb - yt - 52, fill: C.marrow });
    g += scatter(280, 220, 230, 30, 46, 51, (x, y) => el('circle', { cx: x, cy: y, r: 3, fill: '#f4e5c4', stroke: '#d9bd86', 'stroke-width': 0.6 }));
    if (f === 3) for (let k = 0; k < 4; k++) {
      g += el('line', { x1: x0 + 10, y1: yt + 6 + k * 5, x2: x1 - 10, y2: yt + 6 + k * 5, stroke: C.boneD, 'stroke-width': 0.8, opacity: 0.6 });
      g += el('line', { x1: x0 + 10, y1: yb - 6 - k * 5, x2: x1 - 10, y2: yb - 6 - k * 5, stroke: C.boneD, 'stroke-width': 0.8, opacity: 0.6 });
    }
    g += el('line', { x1: x0, y1: yt - 4, x2: x1, y2: yt - 4, stroke: C.perio, 'stroke-width': 1.6 }) + el('line', { x1: x0, y1: yb + 4, x2: x1, y2: yb + 4, stroke: C.perio, 'stroke-width': 1.6 });
    const gp = [262 - gap / 2, yt - 1, 262 + gap / 2, yt - 1, 290 + gap / 2, yb + 1, 290 - gap / 2, yb + 1];
    if (f === 0) {
      g += el('ellipse', { cx: cx, cy: 220, rx: 54, ry: 104, fill: C.blood, opacity: 0.2 });
      g += poly(gp, { fill: C.blood, opacity: 0.85 });
      g += scatter(cx, 220, 44, 92, 26, 57, (x, y) => rbc(x, y, 4.5)) + scatter(cx, 220, 40, 88, 22, 59, (x, y) => plaq(x, y));
      g += macro(246, 128, 0.85) + neutro(306, 120) + macro(312, 312, 0.85) + neutro(244, 314);
      [196, 226, 330, 358].forEach((x, k) => { g += mesen(x, k % 2 ? yb + 14 : yt - 14); });
      g += vaso(d`M204 ${yb + 4}c4 12 -6 18 2 30`, 2.6) + vaso(d`M352 ${yt - 4}c-4 -12 6 -18 -2 -30`, 2.6);
      m.push(['hematoma fracturario rico en plaquetas', 278, 220], ['Neutrófilos y macrófagos', 306, 120], ['células mesenquimales periósticas', 358, yt - 14], ['angiogénesis', 206, yb + 26]);
    } else if (f === 1) {
      g += poly(gp, { fill: C.cart, stroke: C.cartD, 'stroke-width': 1 });
      g += el('ellipse', { cx: cx, cy: 220, rx: 36, ry: 30, fill: C.cart, opacity: 0.9 });
      const r = rng(61);
      for (let k = 0; k < 22; k++) {
        const x = 196 + r() * 160, top = r() < 0.5, ofs = 6 + r() * (bulge * 0.62);
        const yy = top ? yt - ofs : yb + ofs;
        const lim = bulge * (1 - Math.pow((x - cx) / 100, 2)) * 0.68;
        if (ofs < lim) g += k % 3 ? condro(x, yy, 5) : fibro(x, yy, r() * 60 - 30, 18);
      }
      g += condro(cx - 4, 210, 5) + condro(cx + 10, 232, 5);
      g += vaso(d`M220 ${yb + 30}C232 ${yb + 22} 236 ${yb + 14} 250 ${yb + 10}`, 3);
      m.push(['callo blando', 276, yt - 30], ['condrocitos y fibroblastos', 240, yt - 18], ['cartílago hialino y fibrocartílago', 330, yb + 22], ['vascularización del callo', 222, yb + 29]);
    } else if (f === 2) {
      g += poly(gp, { fill: C.bone2, stroke: C.boneD, 'stroke-width': 1 });
      g += el('ellipse', { cx: cx, cy: 220, rx: 30, ry: 26, fill: C.bone2, opacity: 0.9 });
      const r = rng(71);
      for (let k = 0; k < 40; k++) {
        const x = 196 + r() * 160, top = r() < 0.5, ofs = 6 + r() * bulge * 0.7;
        const lim = bulge * (1 - Math.pow((x - cx) / 100, 2)) * 0.7;
        if (ofs < lim) g += el('ellipse', { cx: x, cy: top ? yt - ofs : yb + ofs, rx: 3 + r() * 3, ry: 2 + r() * 2, transform: d`rotate(${r() * 180} ${x} ${top ? yt - ofs : yb + ofs})`, fill: C.marrow, stroke: C.boneD, 'stroke-width': 0.6 });
      }
      for (let x = 212; x <= 340; x += 16) {
        const yo = yt - bulge * (1 - Math.pow((x - cx) / 100, 2)) * 0.74 - 3, yu = yb + bulge * (1 - Math.pow((x - cx) / 100, 2)) * 0.74 + 3;
        g += osteob(x, yo) + osteob(x + 8, yu);
      }
      g += vaso(d`M238 ${yb + 34}C246 ${yb + 20} 258 ${yb + 16} 266 ${yb + 4}`, 3) + vaso(d`M316 ${yt - 32}C306 ${yt - 18} 296 ${yt - 14} 290 ${yt - 2}`, 3);
      m.push(['callo duro', 330, yt - 18], ['osteoblastos', 244, yt - 33], ['osteoide (colágeno tipo I + hidroxiapatita)', 276, 220], ['hueso trenzado', 300, yb + 18], ['Invasión vascular', 240, yb + 32]);
    } else {
      g += el('line', { x1: 262, y1: yt + 2, x2: 290, y2: yb - 2, stroke: C.boneD, 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: 0.7 });
      g += osteoc(248, yt - 14) + osteoc(312, yb + 14) + osteob(288, yt - 12) + osteob(300, yt - 11) + osteob(236, yb + 12);
      m.push(['osteoclastos', 248, yt - 14], ['cortical recupera su grosor', 140, yt + 12], ['médula ósea', 420, 220], ['hueso laminar', 380, yb - 10]);
    }
    return { g, m };
  }

  function cartilago(f, u) {
    let g = '';
    const m = [], x0 = 40, x1 = 520, top = 118, tide = 252, sub = 292;
    g += el('rect', { x: x0, y: top, width: x1 - x0, height: tide - top, fill: C.cart });
    g += el('rect', { x: x0, y: tide, width: x1 - x0, height: DY1 - tide, fill: C.bone });
    g += onda(x0, x1, tide, 2, 26, C.cartD, 1.6);
    g += scatter(280, 336, 240, 34, 22, 81, (x, y, r) => el('ellipse', { cx: x, cy: y, rx: 10 + r() * 8, ry: 7 + r() * 4, fill: C.marrow, stroke: C.boneD, 'stroke-width': 0.8 }));
    g += el('line', { x1: x0, y1: top, x2: x1, y2: top, stroke: C.cartD, 'stroke-width': 2 });
    const big = f === 2;
    const A = big ? [118, top, 224, top, 194, 216, 148, 216] : [132, top, 210, top, 186, 190, 156, 190];
    const B = [338, top, 452, top, 434, 322, 356, 322];
    const fuera = (x, y) => (x > A[0] - 6 && x < A[2] + 6 && y < A[5] + 8) || (x > B[0] - 6 && x < B[2] + 6);
    const r = rng(83);
    for (let x = 48; x < x1; x += 22) {
      if (!fuera(x, 128)) g += el('ellipse', { cx: x, cy: 128 + r() * 6, rx: 6, ry: 2.2, fill: '#c9d4e8', stroke: C.blue, 'stroke-width': 0.7 });
      const ym = 160 + r() * 30; if (!fuera(x + 8, ym)) g += condro(x + 8, ym, 4.5);
      if (x % 44 === 4) for (let k = 0; k < 3; k++) if (!fuera(x + 4, 212 + k * 11)) g += condro(x + 4, 212 + k * 11, 4);
    }
    g += poly(A, { fill: C.white, stroke: C.cartD, 'stroke-width': 1.6 });
    if (big) for (let x = 60; x < 330; x += 16) if (x < 112 || x > 232) g += el('line', { x1: x, y1: top, x2: x + 4, y2: top + 10 + (x % 3) * 3, stroke: C.cartD, 'stroke-width': 1.3 });
    if (f === 0) {
      g += halo(u, 395, 240, 90, 120);
      g += poly(B, { fill: C.clot, opacity: 0.85 });
      for (let k = 0; k < 9; k++) g += el('line', { x1: 342 + k * 12, y1: 124, x2: 360 + k * 8, y2: 318, stroke: '#f0cdc8', 'stroke-width': 0.8, opacity: 0.8 }) + el('line', { x1: 344, y1: 130 + k * 22, x2: 448, y2: 140 + k * 20, stroke: '#f0cdc8', 'stroke-width': 0.8, opacity: 0.8 });
      g += scatter(395, 210, 34, 80, 18, 87, (x, y) => rbc(x, y, 4.5));
      [[148, 150], [196, 150], [164, 178], [182, 172], [140, 132], [204, 132]].forEach(p => { g += el('path', { d: d`M${p[0] - 3} ${p[1] - 3}l6 6M${p[0] + 3} ${p[1] - 3}l-6 6`, stroke: C.blue, 'stroke-width': 1.8 }); });
      g += mesen(372, 300) + mesen(414, 292) + mesen(394, 350) + flecha(394, 336, 394, 312, C.blue, 2) + flecha(436, 352, 422, 316, C.blue, 2);
      m.push(['Lesión superficial', 171, 140], ['MMP-1 y MMP-13', 196, 150], ['Lesión profunda', 400, 124], ['coágulo de fibrina rico en plaquetas', 400, 210], ['Células mesenquimales (MSC)', 414, 292]);
    } else {
      g += poly(B, { fill: C.fibro, stroke: C.fibroD, 'stroke-width': 1.4 });
      const nl = f === 1 ? 9 : 15;
      for (let k = 0; k < nl; k++) g += onda(346 + k * 1.5, 446 - k * 1.2, 132 + k * (180 / nl), f === 1 ? 4 : 2.4, 20, C.fibroD, 1.2, { opacity: 0.8 });
      g += scatter(395, 220, 32, 80, f === 1 ? 14 : 9, 89, (x, y) => celula(x, y, 4.5));
      if (f === 1) {
        g += vaso(d`M360 340C374 326 386 334 398 322`, 3) + vaso(d`M430 344C422 330 434 326 426 318`, 3);
        m.push(['progresión hacia artrosis', 171, 160], ['condroblastos', 384, 178], ['colágeno tipo I (fibrocartílago)', 420, 250], ['VEGF (angiogénesis subcondral)', 398, 330]);
      } else {
        g += onda(338, 452, top + 2, 3, 14, C.fibroD, 2);
        g += el('path', { d: 'M392 120l4 14l-3 8', stroke: C.fibroD, 'stroke-width': 1.6, fill: 'none' });
        m.push(['nunca alcanza las propiedades biomecánicas del cartílago hialino', 280, 190], ['progresión hacia artrosis', 171, 200], ['mayor riesgo de fisuración tardía', 396, 132],
          ['fibrocartílago neoformado madura', 400, 230], ['menor contenido de agrecano', 420, 290]);
      }
    }
    return { g, m };
  }

  function menisco(f, u) {
    let g = '';
    const m = [], cx = 292, cy = 230, R = 140, r1 = 113.3, r2 = 86.7, r0 = 60, a0 = 36, a1 = 324;
    const p = (a, rr) => [cx + rr * Math.cos(rad(a)), cy + rr * Math.sin(rad(a))];
    const sector = (ro, ri, fill) => {
      const A = p(a0, ro), B = p(a1, ro), Cc = p(a1, ri), D = p(a0, ri);
      return el('path', { d: d`M${A[0]} ${A[1]}A${ro} ${ro} 0 1 1 ${B[0]} ${B[1]}L${Cc[0]} ${Cc[1]}A${ri} ${ri} 0 1 0 ${D[0]} ${D[1]}Z`, fill: fill, stroke: 'none' });
    };
    g += el('ellipse', { cx: cx + 10, cy: cy, rx: 222, ry: 160, fill: '#f6f7fb', stroke: C.light, 'stroke-width': 2 });
    if (f === 0) g += halo(u, p(175, 127)[0], p(175, 127)[1], 70, 80);
    g += sector(R, r1, '#ecd8d0') + sector(r1, r2, '#f1e6da') + sector(r2, r0, '#f8f4ec');
    [100, 122, 132].forEach(rr => { g += el('path', { d: arco(cx, cy, rr, a0 + 4, a1 - 4), fill: 'none', stroke: '#d6c6aa', 'stroke-width': 0.9 }); });
    [r1, r2].forEach(rr => { g += el('path', { d: arco(cx, cy, rr, a0, a1), fill: 'none', stroke: '#b3a183', 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }); });
    g += sector(R, r0, 'none').replace('stroke="none"', `stroke="${C.colD}" stroke-width="2"`);
    g += vaso(arco(cx, cy, R + 13, 58, 302), 3.5);
    for (let a = 70; a <= 290; a += 22) { const s = p(a, R + 12), e = p(a + 4, R - 22); g += vaso(d`M${s[0]} ${s[1]}L${e[0]} ${e[1]}`, 2); }
    const t1 = arco(cx, cy, 127, 152, 200), t2 = arco(cx, cy, 73, 228, 262);
    const grieta = path => el('path', { d: path, fill: 'none', stroke: '#6b5a45', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    g += grieta(t2);
    if (f === 0) {
      g += el('path', { d: t1, fill: 'none', stroke: C.blood, 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0.45 }) + grieta(t1);
      for (let a = 154; a <= 198; a += 7) { const q = p(a, 127 + ((a / 7) % 2 ? 5 : -5)); g += rbc(q[0], q[1], 3.6); }
      const nq = p(205, 100), mq = p(140, 104); g += neutro(nq[0], nq[1]) + macro(mq[0], mq[1], 0.75);
      for (let a = 232; a <= 258; a += 13) { const s = p(a, 46), e = p(a, 64); g += flecha(s[0], s[1], e[0], e[1], C.blue, 1.6); }
      m.push(['Zona roja-roja', ...p(118, 127)], ['arteria genicular', ...p(92, R + 13)], ['hematoma local rico en plaquetas', ...p(176, 127)], ['Zona blanca-blanca', ...p(125, 72)], ['difusión desde el líquido sinovial', ...p(245, 58)]);
    } else if (f === 1) {
      g += el('path', { d: t1, fill: 'none', stroke: '#dcbcac', 'stroke-width': 11, 'stroke-linecap': 'round' });
      for (let a = 158; a <= 196; a += 12) { const s = p(a, R - 4), e = p(a + 2, 124); g += vaso(d`M${s[0]} ${s[1]}L${e[0]} ${e[1]}`, 1.8); }
      for (let a = 160; a <= 194; a += 17) { const q = p(a, 128); g += fibro(q[0], q[1], a + 90, 18); }
      const s1 = p(170, R + 4), e1 = p(170, 134), s2 = p(188, R + 4), e2 = p(188, 134);
      g += flecha(s1[0], s1[1], e1[0], e1[1], C.blue, 2) + flecha(s2[0], s2[1], e2[0], e2[1], C.blue, 2);
      m.push(['Fibroblastos y condroblastos', ...p(160, 128)], ['cicatrización fibrovascular', ...p(180, 125)], ['colágeno tipo I', ...p(196, 127)], ['zona roja-blanca', ...p(125, 100)]);
    } else {
      for (let k = -2; k <= 2; k++) g += el('path', { d: arco(cx, cy, 127 + k * 3, 148, 204), fill: 'none', stroke: C.colD, 'stroke-width': 1.3 });
      g += el('path', { d: t1, fill: 'none', stroke: '#8f7b5f', 'stroke-width': 1.2, 'stroke-dasharray': '3 4' });
      g += flecha(...p(150, 160), ...p(170, 160), C.navy, 2.5, 'te-flow') + flecha(...p(210, 160), ...p(190, 160), C.navy, 2.5, 'te-flow');
      m.push(['60–70% del original a los 6 meses', ...p(145, 127)], ['colágeno tipo I según las líneas de carga', ...p(178, 127)], ['nunca recupera las propiedades biomecánicas', ...p(118, 100)], ['generalmente meniscectomía parcial', ...p(245, 73)]);
    }
    // se reduce todo el dibujo alrededor del centro para dejar aire con el encabezado y la línea de tiempo
    const k = 0.88;
    return {
      g: el('g', { transform: d`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})` }, g),
      m: m.map(([t, x, y]) => [t, cx + (x - cx) * k, cy + (y - cy) * k])
    };
  }

  function nervio(f, u) {
    let g = '';
    const m = [], y = 222, sx = 78, lx = 232, ex = 470;
    // músculo diana
    g += el('rect', { x: 474, y: 148, width: 54, height: 148, rx: 12, fill: `url(#${u}${f === 2 ? 'str' : 'strP'})`, stroke: C.muscleD, 'stroke-width': 1.4 });
    // endoneuro
    g += el('line', { x1: 114, y1: y - 18, x2: ex, y2: y - 18, stroke: '#c9cfe0', 'stroke-width': 1.2 }) + el('line', { x1: 114, y1: y + 18, x2: ex, y2: y + 18, stroke: '#c9cfe0', 'stroke-width': 1.2 });
    const mielina = (xa, xb, h) => {
      let o = '';
      for (let x = xa; x + 12 < xb; x += 46) {
        const w = Math.min(40, xb - x);
        o += el('rect', { x: x, y: y - h / 2, width: w, height: h, rx: h / 2, fill: C.mye, stroke: C.myeD, 'stroke-width': 1.3 }) + el('ellipse', { cx: x + w / 2, cy: y - h / 2 + 2.5, rx: 5, ry: 2, fill: C.nuc, opacity: 0.8 });
      }
      return o;
    };
    const axon = (xa, xb, w) => el('line', { x1: xa, y1: y, x2: xb, y2: y, stroke: C.axD, 'stroke-width': w + 2, 'stroke-linecap': 'round' }) + el('line', { x1: xa, y1: y, x2: xb, y2: y, stroke: C.ax, 'stroke-width': w, 'stroke-linecap': 'round' });
    const schwann = (xa, xb) => { let o = ''; for (let x = xa; x < xb - 10; x += 34) o += el('ellipse', { cx: x + 15, cy: y, rx: 16, ry: 6, fill: C.cell, stroke: C.blue, 'stroke-width': 1.1 }) + el('ellipse', { cx: x + 15, cy: y, rx: 4, ry: 2, fill: C.nuc }); return o; };
    // soma
    g += el('circle', { cx: sx, cy: y, r: f === 0 ? 41 : 36, fill: C.soma, stroke: C.axD, 'stroke-width': 1.6 });
    const rr = rng(91);
    for (let k = 0; k < 22; k++) {
      const a = rr() * Math.PI * 2, dd = f === 0 ? 26 + rr() * 10 : 12 + rr() * 20;
      g += el('circle', { cx: sx + Math.cos(a) * dd, cy: y + Math.sin(a) * dd, r: 1.8, fill: C.blue, opacity: 0.6 });
    }
    g += f === 0 ? el('circle', { cx: sx + 18, cy: y - 18, r: 9, fill: C.light, stroke: C.blue, 'stroke-width': 1.4 }) : el('circle', { cx: sx, cy: y, r: 10, fill: C.light, stroke: C.blue, 'stroke-width': 1.4 });
    g += axon(sx + 34, lx - 6, 5) + mielina(122, lx - 8, 24);
    g += el('path', { d: d`M${lx} ${y - 30}l-6 10l8 8l-6 10l8 8l-6 10`, fill: 'none', stroke: C.navy, 'stroke-width': 2, 'stroke-dasharray': f === 2 ? '3 4' : null });
    if (f === 0) {
      g += schwann(252, ex);
      for (let x = 250; x < ex - 8; x += 22 + (x % 3) * 4) g += el('line', { x1: x, y1: y - 9 + (x % 5), x2: x + 9, y2: y - 9 + (x % 5), stroke: C.axD, 'stroke-width': 3, 'stroke-linecap': 'round' });
      for (let x = 262; x < ex - 8; x += 30) g += el('ellipse', { cx: x, cy: y + 11 - (x % 4), rx: 6, ry: 3.5, fill: C.mye, stroke: C.myeD, 'stroke-width': 1.1 });
      g += macro(306, 252, 0.7) + macro(402, 190, 0.7);
      m.push(['cromatolisis central', sx, y], ['degeneración walleriana', 282, y - 6], ['células de Schwann', 368, y], ['bandas de Büngner', 437, y], ['macrófagos', 306, 252]);
    } else if (f === 1) {
      g += schwann(384, ex);
      g += el('path', { d: d`M${lx - 4} ${y}C270 ${y - 4} 300 ${y + 4} 336 ${y}S370 ${y - 3} 380 ${y}`, fill: 'none', stroke: C.axD, 'stroke-width': 4, 'stroke-linecap': 'round' });
      for (let x = 250; x < 344; x += 32) g += el('rect', { x: x, y: y - 7, width: 26, height: 14, rx: 7, fill: C.mye, stroke: C.myeD, 'stroke-width': 1.1 });
      g += el('path', { d: d`M380 ${y}l10 -7M380 ${y}l12 0M380 ${y}l10 7`, stroke: C.axD, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
      g += flecha(252, 184, 368, 184, C.navy, 2.5, 'te-flow');
      g += el('circle', { cx: 386, cy: 164, r: 7, fill: C.light, stroke: C.navy, 'stroke-width': 1.6 }) + el('path', { d: 'M386 172l0 18M378 176l-4 6M394 176l4 6', stroke: C.navy, 'stroke-width': 1.6 });
      g += el('line', { x1: lx, y1: 266, x2: ex, y2: 266, stroke: C.mute, 'stroke-width': 1.2 });
      for (let x = lx; x <= ex; x += 17) g += el('line', { x1: x, y1: 262, x2: x, y2: 270, stroke: C.mute, 'stroke-width': 1.2 });
      m.push(['1–4 mm/día', 310, 184], ['re-mielinizan', 295, y], ['signo de Tinel', 386, 164], ['tubos de Büngner', 432, y]);
    } else {
      g += axon(lx - 6, ex + 4, 4) + mielina(252, ex - 6, 18);
      g += el('path', { d: d`M${ex} ${y}C${ex + 2} ${y - 14} ${ex + 4} 200 478 192M${ex} ${y}C${ex + 2} ${y + 14} ${ex + 4} 246 478 252`, fill: 'none', stroke: C.axD, 'stroke-width': 3 });
      [192, 252].forEach(yy => { g += el('path', { d: d`M476 ${yy - 7}q8 7 0 14`, fill: 'none', stroke: C.navy, 'stroke-width': 3 }) + el('circle', { cx: 480, cy: yy, r: 3, fill: C.axD }); });
      m.push(['placas motoras', 480, 192], ['mielina progresivamente aumenta su grosor', 360, y - 9], ['nuevas sinapsis', 480, 252], ['reinervación muscular', 510, 284]);
    }
    return { g, m };
  }

  function piel(f, u) {
    let g = '';
    const m = [], x0 = 40, x1 = 520, top = 118, der = 288;
    // capas
    g += el('rect', { x: x0, y: top, width: x1 - x0, height: DY1 - top, fill: C.skinD });
    g += el('rect', { x: x0, y: der, width: x1 - x0, height: DY1 - der, fill: '#f7eed6' });
    for (let y = der + 14, row = 0; y + 13 <= DY1; y += 25, row++) for (let x = x0 + 12 + (row % 2) * 14; x < x1; x += 29) g += el('circle', { cx: x, cy: y, r: 13, fill: C.fat, stroke: C.fatD, 'stroke-width': 1 });
    g += scatter(280, 215, 230, 60, 46, 101, (x, y, r) => squig(x, y, 16, r() * 180, '#d8c3ad', 1.3));
    let ep = d`M${x0} ${top}L${x1} ${top}L${x1} 140`;
    for (let x = x1; x > x0; x -= 24) ep += d`Q${x - 12} 158 ${x - 24} 140`;
    g += el('path', { d: ep + 'Z', fill: C.skinE, stroke: C.skinED, 'stroke-width': 1.2 });
    g += el('line', { x1: x0, y1: top + 4, x2: x1, y2: top + 4, stroke: C.skinED, 'stroke-width': 1, opacity: 0.5 });
    g += vaso(d`M${x0} 276C120 270 180 284 240 276S400 270 ${x1} 278`, 3);
    const ancho = f === 0 ? 6 : 3.5;
    [80, 140, 420, 480].concat(f === 2 ? [200, 360] : []).forEach(x => { g += vaso(d`M${x} 276C${x - 10} 220 ${x - 8} 170 ${x} 160C${x + 8} 170 ${x + 10} 220 ${x + 4} 276`, x === 140 || x === 420 ? ancho : 2.2); });
    const Wd = [216, top, 344, top, 304, 284, 256, 284];
    if (f === 0) {
      g += halo(u, 280, 210, 150, 120);
      g += poly(Wd, { fill: C.clot, opacity: 0.88 });
      for (let k = 0; k < 9; k++) g += el('line', { x1: 222 + k * 13, y1: 122, x2: 262 + k * 5, y2: 280, stroke: '#f1cfc9', 'stroke-width': 0.8, opacity: 0.75 }) + el('line', { x1: 224 + k * 2, y1: 136 + k * 17, x2: 336 - k * 2.5, y2: 130 + k * 17, stroke: '#f1cfc9', 'stroke-width': 0.8, opacity: 0.75 });
      g += scatter(280, 190, 34, 70, 18, 103, (x, y) => rbc(x, y, 4.5)) + scatter(286, 236, 18, 30, 14, 107, (x, y) => plaq(x, y));
      g += el('rect', { x: 214, y: top - 6, width: 132, height: 10, rx: 5, fill: C.clot });
      g += neutro(206, 196) + neutro(354, 176) + macro(352, 236, 0.8);
      m.push(['vasodilatación', 140, 200], ['coágulo de fibrina', 266, 158], ['Neutrófilos (0–48 h)', 206, 196], ['Macrófagos (48 h en adelante)', 352, 236], ['plaquetas', 288, 240]);
    } else if (f === 1) {
      g += poly(Wd, { fill: C.gran, stroke: '#c99e93', 'stroke-width': 1.2 });
      for (let x = 238; x <= 320; x += 20) g += vaso(d`M${x} 276C${x - 6} 230 ${x - 4} 190 ${x + 4} 170C${x + 10} 190 ${x + 12} 230 ${x + 8} 276`, 2.2);
      g += fibro(250, 216, 30, 20) + fibro(300, 236, -30, 20) + fibro(272, 190, 80, 18);
      g += el('path', { d: d`M216 ${top}L258 ${top + 2}L216 ${top + 10}Z`, fill: C.skinE, stroke: C.skinED }) + el('path', { d: d`M344 ${top}L302 ${top + 2}L344 ${top + 10}Z`, fill: C.skinE, stroke: C.skinED });
      g += el('rect', { x: 256, y: top - 5, width: 48, height: 8, rx: 4, fill: C.clot });
      g += flecha(200, 100, 244, 100, C.navy, 2.5, 'te-flow') + flecha(360, 100, 316, 100, C.navy, 2.5, 'te-flow');
      g += flecha(190, 214, 228, 214, C.blue, 2.5) + flecha(370, 214, 332, 214, C.blue, 2.5);
      m.push(['queratinocitos migran desde los márgenes', 240, top + 3], ['fibroblastos sintetizan colágeno tipo III', 272, 190], ['miofibroblastos', 336, 214], ['Angiogénesis', 300, 238], ['tejido de granulación', 270, 262]);
    } else {
      g += el('rect', { x: 236, y: 136, width: 88, height: 10, fill: C.skinE });
      g += el('line', { x1: 236, y1: 141, x2: 324, y2: 141, stroke: C.skinED, 'stroke-width': 1.2 });
      g += poly([238, 146, 322, 146, 300, 282, 260, 282], { fill: C.col, stroke: C.colD, 'stroke-width': 1 });
      for (let y = 154; y < 280; y += 8) { const w = 40 - (y - 146) * 0.14; g += el('line', { x1: 280 - w, y1: y, x2: 280 + w, y2: y, stroke: C.colD, 'stroke-width': 2 }); }
      m.push(['cicatriz pálida', 300, 160], ['colágeno tipo I más grueso y organizado en haces paralelos', 280, 214], ['70–80% del normal a los 3 meses', 270, 266]);
    }
    return { g, m };
  }

  const ESQ = {
    musculo: { fases: 3, dib: musculo }, tendon: { fases: 3, dib: tendon }, ligamento: { fases: 3, dib: ligamento },
    hueso: { fases: 4, dib: hueso }, cartilago: { fases: 3, dib: cartilago }, menisco: { fases: 3, dib: menisco },
    nervio: { fases: 3, dib: nervio }, piel: { fases: 3, dib: piel }
  };

  /* ---------- composición ---------- */
  function datosPorDefecto() { return typeof TISSUES !== 'undefined' ? TISSUES : []; } // eslint-disable-line no-undef
  function buscar(id, datos) { return (datos || datosPorDefecto()).find(t => t && t.id === id) || null; }

  /** Marcas de una fase: texto pedido, texto encontrado en TISSUES (o null) y punto de anclaje. */
  function marcas(id, fase, datos, uid) {
    const t = buscar(id, datos), E = ESQ[id];
    if (!t || !E || !t.phases || !t.phases.length) return [];
    const i = clamp(fase | 0, 0, t.phases.length - 1);
    const fuentes = [plano(t.phases[i].body), plano(t.desc), plano(t.note)];
    return E.dib(Math.min(i, E.fases - 1), uid || 'te-').m.map(([q, x, y]) => {
      let txt = null;
      for (const s of fuentes) {
        const k = s.toLowerCase().indexOf(q.toLowerCase());
        if (k >= 0) { txt = s.substr(k, q.length); break; }
      }
      if (txt) txt = txt.charAt(0).toUpperCase() + txt.slice(1);
      return { pedido: q, texto: txt, x: x, y: y };
    });
  }

  function partir(s, max) {
    const out = []; let line = '';
    s.split(' ').forEach(w => {
      if (line && (line + ' ' + w).length > max) { out.push(line); line = w; } else line = line ? line + ' ' + w : w;
    });
    if (line) out.push(line);
    return out;
  }

  function rotulos(ms) {
    const LH = 18, GAP = 10, topY = DY0 + 4, bot = DY1 - 4;
    const it = ms.map(mm => ({ x: mm.x, y: mm.y, lines: partir(mm.texto, 24) })).sort((a, b) => a.y - b.y);
    it.forEach(o => { o.h = o.lines.length * LH; });
    let y = topY;
    it.forEach(o => { o.ly = Math.max(y, o.y - o.h / 2); y = o.ly + o.h + GAP; });
    for (let k = it.length - 1; k >= 0; k--) {
      const lim = k === it.length - 1 ? bot - it[k].h : it[k + 1].ly - GAP - it[k].h;
      it[k].ly = Math.max(topY, Math.min(it[k].ly, lim));
    }
    let lines = '', dots = '', txt = '';
    it.forEach(o => {
      const my = o.ly + LH * 0.62, pts = `${n(o.x)},${n(o.y)} ${n(LX - 14)},${n(my)} ${n(LX - 4)},${n(my)}`;
      lines += el('polyline', { points: pts, fill: 'none', stroke: C.white, 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: 0.85 }) +
        el('polyline', { points: pts, fill: 'none', stroke: C.navy2, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
      dots += el('circle', { cx: o.x, cy: o.y, r: 4.5, fill: C.navy, stroke: C.white, 'stroke-width': 2 });
      txt += el('text', { x: LX, y: o.ly + LH - 4, 'font-size': 15, fill: C.navy2, 'font-weight': 600 },
        o.lines.map((l, j) => el('tspan', { x: LX, dy: j ? LH : 0 }, esc(l))).join(''));
    });
    return el('g', { class: 'te-rot' }, lines + dots + txt);
  }

  function lineaTiempo(t, i) {
    const nF = t.phases.length, x0 = 30, x1 = 770, gap = 8, y = 414, h = 34;
    const w = (x1 - x0 - gap * (nF - 1)) / nF;
    let o = el('text', { x: x0, y: 403, 'font-size': 14, fill: C.navy2, 'font-weight': 700 }, 'Total: ' + esc(t.totalTime || '')) +
      el('text', { x: x1, y: 403, 'font-size': 12, fill: C.mute, 'text-anchor': 'end' }, 'Tramos de igual ancho (escala no proporcional)');
    o += el('line', { x1: x0, y1: y + h / 2, x2: x1, y2: y + h / 2, stroke: C.light, 'stroke-width': 4 });
    t.phases.forEach((ph, k) => {
      const x = x0 + k * (w + gap), on = k === i;
      const lines = partir(ph.time || '', Math.max(10, Math.floor(w / 8)));
      o += el('g', { class: 'te-seg', 'data-te-fase': k },
        el('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: on ? C.navy : C.light, stroke: on ? C.navy2 : '#c5cde4', 'stroke-width': 1.5 }) +
        el('text', { x: x + w / 2, y: y + 22, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: on ? C.white : C.navy }, 'Fase ' + (k + 1)) +
        el('text', { x: x + w / 2, y: y + h + 18, 'font-size': 14, 'text-anchor': 'middle', fill: on ? C.navy2 : C.mute, 'font-weight': on ? 700 : 400 },
          lines.slice(0, 2).map((l, j) => el('tspan', { x: x + w / 2, dy: j ? 17 : 0 }, esc(l))).join('')));
      if (on) o += poly([x + w / 2 - 8, y - 3, x + w / 2 + 8, y - 3, x + w / 2, y + 5], { fill: C.navy2 });
    });
    return el('g', { class: 'te-tl' }, o);
  }

  function defs(u) {
    const pat = (id, base) => el('pattern', { id: u + id, width: 7, height: 12, patternUnits: 'userSpaceOnUse' },
      el('rect', { width: 7, height: 12, fill: base }) + el('rect', { width: 2.2, height: 12, fill: C.muscleD, opacity: base === C.muscle ? 0.5 : 0.25 }));
    return el('defs', {}, pat('str', C.muscle) + pat('strP', C.muscleP) +
      el('radialGradient', { id: u + 'halo' }, el('stop', { offset: 0, 'stop-color': C.infl, 'stop-opacity': 0.3 }) + el('stop', { offset: 1, 'stop-color': C.infl, 'stop-opacity': 0 })));
  }

  /** Cadena SVG completa de un tejido en una fase. Devuelve '' si no hay datos o esquema. */
  function svg(id, fase, datos, uid) {
    const t = buscar(id, datos), E = ESQ[id];
    if (!t || !E || !t.phases || !t.phases.length) return '';
    const u = uid || 'te-';
    const i = clamp(fase | 0, 0, t.phases.length - 1), ph = t.phases[i];
    const dib = E.dib(Math.min(i, E.fases - 1), u);
    const ms = marcas(id, i, datos, u).filter(mm => mm.texto);
    const label = `Esquema didáctico de ${t.name}, fase ${i + 1} de ${t.phases.length}: ${ph.name} (${ph.time}). Se señala: ${ms.map(mm => mm.texto).join('; ')}.`;
    const head = el('text', { x: 30, y: 32, 'font-size': 20, 'font-weight': 700, fill: C.navy2 }, esc(`${i + 1}. ${ph.name}`)) +
      el('text', { x: 30, y: 57, 'font-size': 15, fill: C.blue, 'font-weight': 600 }, 'Plazo: ' + esc(ph.time)) +
      el('rect', { x: 652, y: 42, width: 138, height: 22, rx: 11, fill: C.light }) +
      el('text', { x: 721, y: 58, 'font-size': 12.5, 'font-style': 'italic', 'text-anchor': 'middle', fill: C.navy }, 'Esquema didáctico');
    return el('svg', {
      xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${W} ${H}`, class: 'te-svg', role: 'img', 'aria-label': esc(label),
      'font-family': FONT, preserveAspectRatio: 'xMidYMid meet'
    }, defs(u) + el('rect', { width: W, height: H, fill: C.white }) + head +
      el('g', { class: 'te-dib' }, dib.g) + rotulos(ms) + lineaTiempo(t, i));
  }

  /* ---------- reproductor (lógica pura, un solo temporizador) ---------- */
  function reproductor(o) {
    const nF = o.n | 0, ms = o.intervalo || 4500;
    const setI = o.setInterval || ((fn, t) => setInterval(fn, t));
    const clrI = o.clearInterval || (h => clearInterval(h));
    let i = clamp(o.inicio | 0, 0, Math.max(0, nF - 1)), jugando = !o.reducido, visible = o.visible !== false, timer = null, muerto = false;
    function sync() {
      const debe = jugando && visible && !muerto && nF > 1;
      if (debe && timer === null) timer = setI(tick, ms);
      else if (!debe && timer !== null) { clrI(timer); timer = null; }
    }
    function avisar() { if (o.alCambiar) o.alCambiar(i, jugando); }
    function tick() {
      if (muerto) return;
      if (o.oculto && o.oculto()) return; // sin IntersectionObserver: no se pinta nada mientras está oculto
      i = (i + 1) % nF; avisar();
    }
    const api = {
      ir(k) { if (muerto) return; i = ((k % nF) + nF) % nF; jugando = false; sync(); avisar(); },
      paso(dlt) { api.ir(i + dlt); },
      play() { if (muerto) return; jugando = true; sync(); avisar(); },
      pause() { if (muerto) return; jugando = false; sync(); avisar(); },
      toggle() { jugando ? api.pause() : api.play(); },
      setVisible(v) { visible = !!v; sync(); },
      destroy() { muerto = true; sync(); },
      estado() { return { fase: i, jugando: jugando, visible: visible, activo: timer !== null, destruido: muerto }; }
    };
    sync();
    return api;
  }

  /* ---------- DOM ---------- */
  const CSS = `
.te-root{--te-n:#1b2a57;--te-n2:#14213f;--te-b:#33498c;--te-l:#e6eaf5;background:#fff;color:#14213f;border:1px solid #d5dbec;border-radius:14px;padding:14px;margin:14px 0;font-family:${FONT}}
.te-root *{box-sizing:border-box}
.te-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.te-tit{font-size:16px;font-weight:700;color:var(--te-n2);margin:0}
.te-ctrl{display:flex;gap:6px;flex-wrap:wrap}
.te-btn{appearance:none;font:inherit;font-size:15px;font-weight:600;min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid var(--te-b);background:#fff;color:var(--te-n);cursor:pointer}
.te-btn:hover{background:var(--te-l)}
.te-btn:focus-visible,.te-fase:focus-visible{outline:3px solid var(--te-b);outline-offset:2px}
.te-btn.te-play{background:var(--te-n);border-color:var(--te-n);color:#fff;min-width:132px}
.te-fases{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}
.te-fase{appearance:none;font:inherit;flex:1 1 150px;min-height:56px;text-align:left;padding:8px 12px;border-radius:10px;border:2px solid #c5cde4;background:#fff;color:var(--te-n);cursor:pointer;display:flex;flex-direction:column;gap:2px}
.te-fase:hover{border-color:var(--te-b)}
.te-fase[aria-pressed="true"]{background:var(--te-n);border-color:var(--te-n2);color:#fff}
.te-fase b{font-size:15px;line-height:1.25}
.te-fase small{font-size:13px;opacity:.85}
.te-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:10px;border:1px solid var(--te-l)}
.te-svg{display:block;width:100%;min-width:680px;height:auto}
.te-seg{cursor:pointer}
.te-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.te-vacio{margin:0;color:#55617f}
.te-dib{animation:te-fade .45s ease-out}
@keyframes te-fade{from{opacity:.15}to{opacity:1}}
.te-pulse{animation:te-pulse 2.6s ease-in-out infinite}
@keyframes te-pulse{50%{opacity:.5}}
.te-flow{stroke-dasharray:8 5;animation:te-flow 1.1s linear infinite}
@keyframes te-flow{to{stroke-dashoffset:-13}}
.te-root.te-paused .te-pulse,.te-root.te-paused .te-flow{animation-play-state:paused}
@media (prefers-reduced-motion: reduce){.te-root *,.te-root *::before{animation:none!important;transition:none!important}}
@media (max-width:520px){.te-root{padding:10px}.te-fase{flex-basis:100%}}
`;

  let seq = 0;
  function render(cont, id, datos) {
    datos = datos || datosPorDefecto();
    const t = buscar(id, datos);
    const root = document.createElement('div');
    root.className = 'te-root';
    if (!t || !ESQ[id] || !t.phases || !t.phases.length) {
      root.innerHTML = `<style>${CSS}</style><p class="te-vacio">No hay esquema disponible para este tejido.</p>`;
      cont.appendChild(root);
      return { destroy() { if (root.parentNode) root.parentNode.removeChild(root); } };
    }
    const u = 'te' + (++seq) + '-';
    const reducido = !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    root.innerHTML = `<style>${CSS}</style>
<div class="te-head"><p class="te-tit">Esquema de curación: ${esc(t.name)}</p>
<div class="te-ctrl"><button type="button" class="te-btn" data-te-accion="prev" aria-label="Fase anterior">◀ Anterior</button><button type="button" class="te-btn te-play" data-te-accion="play"></button><button type="button" class="te-btn" data-te-accion="next" aria-label="Fase siguiente">Siguiente ▶</button></div></div>
<div class="te-fases" role="group" aria-label="Fases de curación de ${esc(t.name)}">${t.phases.map((ph, k) =>
      `<button type="button" class="te-fase" data-te-fase="${k}" aria-pressed="false"><b>${k + 1}. ${esc(ph.name)}</b><small>${esc(ph.time)}</small></button>`).join('')}</div>
<div class="te-scroll"><div class="te-fig"></div></div><p class="te-sr" aria-live="polite"></p>`;
    cont.appendChild(root);
    const fig = root.querySelector('.te-fig'), live = root.querySelector('.te-sr'), play = root.querySelector('.te-play');
    const botones = Array.prototype.slice.call(root.querySelectorAll('.te-fase'));
    let pintada = -1;
    function pinta(i, jugando) {
      if (i !== pintada) {
        fig.innerHTML = svg(id, i, datos, u);
        botones.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
        live.textContent = `Fase ${i + 1} de ${t.phases.length}: ${t.phases[i].name}, ${t.phases[i].time}`;
        pintada = i;
      }
      play.textContent = jugando ? '⏸ Pausar' : '▶ Reproducir';
      play.setAttribute('aria-label', jugando ? 'Pausar la reproducción paso a paso' : 'Reproducir las fases paso a paso');
      root.classList.toggle('te-paused', !jugando);
    }
    const rep = reproductor({
      n: t.phases.length, reducido: reducido, alCambiar: pinta,
      oculto: () => !root.isConnected || root.getClientRects().length === 0
    });
    pinta(0, rep.estado().jugando);
    function onClick(ev) {
      const el2 = ev.target.closest ? ev.target.closest('[data-te-fase],[data-te-accion]') : null;
      if (!el2 || !root.contains(el2)) return;
      const f = el2.getAttribute('data-te-fase');
      if (f !== null) { rep.ir(parseInt(f, 10)); return; }
      const a = el2.getAttribute('data-te-accion');
      if (a === 'play') rep.toggle(); else if (a === 'prev') rep.paso(-1); else if (a === 'next') rep.paso(1);
    }
    root.addEventListener('click', onClick);
    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(es => { rep.setVisible(es[es.length - 1].isIntersecting); });
      io.observe(root);
    }
    let vivo = true;
    return {
      destroy() {
        if (!vivo) return; vivo = false;
        rep.destroy();
        if (io) io.disconnect();
        root.removeEventListener('click', onClick);
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  const TiemposEsquemas = {
    ids: Object.keys(ESQ), render: render, svg: svg, marcas: marcas, reproductor: reproductor,
    _plano: plano
  };
  if (typeof window !== 'undefined') window.TiemposEsquemas = TiemposEsquemas;
  if (typeof module !== 'undefined') module.exports = TiemposEsquemas;
})();
