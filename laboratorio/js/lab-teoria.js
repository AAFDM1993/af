/* Dentro de la guía el laboratorio muestra solo lo interactivo: los cuadros de texto fijo se ocultan
   y su contenido pasa a la pestaña «Resumen» del agente. Abierto por sí solo, el laboratorio no cambia. */
var LabTeoria = (function () {
  /* Cuadros sin controles ni dibujo que sí responden a la interacción (resultados, lecturas, casos). */
  var VIVOS = {
    '*': ['Caso clínico'],
    tens: ['Convencional (alta frecuencia, sensorial)'],
    galvanica: ['Mecanismo'],
    diadinamicas: ['Monofásica fija (MF)'],
    fototerapia: ['Efectos según la duración'],
    hidroterapia: ['Tanque de Hubbard (aplicación total)'],
    laser: ['Lecturas'],
    ultrasonido: ['Lecturas', 'Lectura', 'Calculadora de dosis'],
    magneto: ['Cuántos gauss llegan a cada capa (con la intensidad elegida arriba)'],
    analgesia: ['Qué pasa']
  };
  /* La ficha ya tiene estos temas: se ocultan sin repetirlos (salvo en agentes sin ficha). */
  var EN_FICHA = ['Indicaciones', 'Cómo actúa'];

  function esTeoria(modulo, titulo, tieneControles, tieneDibujo) {
    if (tieneControles || tieneDibujo || !titulo) return false;
    return VIVOS['*'].indexOf(titulo) < 0 && (VIVOS[modulo] || []).indexOf(titulo) < 0;
  }
  function repetidoEnFicha(titulo) { return EN_FICHA.indexOf(titulo) > -1; }

  /* Solo navegador: oculta la teoría del módulo montado en root y la devuelve. */
  function separar(root, modulo) {
    var bloques = [];
    [].forEach.call(root.querySelectorAll('.card'), function (c) {
      var h = c.querySelector('h2, h3'), titulo = h ? h.textContent.trim() : '';
      var controles = !!c.querySelector('input, select, button, textarea'), dibujo = !!c.querySelector('svg, canvas');
      if (!esTeoria(modulo, titulo, controles, dibujo)) return;
      var copia = c.cloneNode(true), t = copia.querySelector('h2, h3');
      if (t) t.parentNode.removeChild(t);
      [].forEach.call(copia.querySelectorAll('[id], [style]'), function (e) { e.removeAttribute('id'); e.removeAttribute('style'); });
      bloques.push({ titulo: titulo, html: copia.innerHTML, repetido: repetidoEnFicha(titulo) });
      c.style.display = 'none';
    });
    /* pestañas que quedaron sin nada que mostrar */
    var botones = [].slice.call(root.querySelectorAll('nav button[data-t]')), activos = [];
    botones.forEach(function (b) {
      var s = root.getElementById(b.getAttribute('data-t'));
      var queda = !s || [].some.call(s.querySelectorAll('.card'), function (c) { return c.style.display !== 'none'; });
      if (queda) activos.push(b); else b.style.display = 'none';
    });
    var actual = botones.filter(function (b) { return b.classList.contains('on'); })[0];
    if (actual && actual.style.display === 'none' && activos[0]) activos[0].click();
    return bloques;
  }

  return { esTeoria: esTeoria, repetidoEnFicha: repetidoEnFicha, separar: separar };
})();
if (typeof module !== 'undefined') module.exports = LabTeoria;
