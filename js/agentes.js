/* ===== CENTRO POR AGENTE =====
   Une, por agente, la ficha de Referencia (y su mecanismo) con el módulo del Laboratorio.
   fichas = ids de REF_AGENTS · mecs = num de MECHS · lab = id del módulo (o null). */
const AGENTES_GRUPOS = (function () {
  function A(id, nombre, fichas, mecs, lab, nota) { return { id: id, nombre: nombre, fichas: fichas, mecs: mecs, lab: lab, nota: nota || '' }; }
  function U(a) { a.unificado = true; return a; } /* ficha y laboratorio comparten fuente */
  const TERMO = 'La ficha es compartida: termoterapia (calor, frío y parafina) en un solo texto.';
  const RUSAS = 'La ficha es compartida: «Corrientes rusas (EMS)» cubre Kotz, EMS y VMS.';
  return [
    { titulo: 'Calor y frío', agentes: [
      U(A('chc', 'Compresas calientes (CHC)', ['termo'], ['13'], 'chc', TERMO)),
      U(A('parafina', 'Parafina', ['termo'], ['13'], 'parafina', TERMO)),
      U(A('crioterapia', 'Crioterapia', ['termo'], ['13'], 'crioterapia', TERMO))] },
    { titulo: 'Luz y agua', agentes: [
      U(A('fototerapia', 'Fototerapia (IR y UV)', ['ir', 'uv'], ['14', '15'], 'fototerapia')),
      U(A('hidroterapia', 'Hidroterapia', ['hidro'], ['16'], 'hidroterapia'))] },
    { titulo: 'Ultrasonido y láser', agentes: [
      U(A('ultrasonido', 'Ultrasonido', ['us'], ['3'], 'ultrasonido')),
      U(A('laser', 'Láser', ['laser'], ['4'], 'laser'))] },
    { titulo: 'Magnetoterapia', agentes: [
      U(A('magneto', 'Magnetoterapia', ['mag'], ['6'], 'magneto'))] },
    { titulo: 'Electroterapia', agentes: [
      U(A('tens', 'TENS', ['tens'], ['1'], 'tens')),
      U(A('interferencial', 'Interferencial', ['inter'], ['2'], 'interferencial')),
      U(A('galvanica', 'Galvánica y Trabert', ['galv', 'trabert'], ['8', '12'], 'galvanica')),
      U(A('diadinamicas', 'Diadinámicas', ['diad'], ['9'], 'diadinamicas')),
      U(A('alto-voltaje', 'Alto voltaje (CPAV)', ['hvpc'], ['11'], 'alto-voltaje')),
      U(A('microcorrientes', 'Microcorrientes', [], [], 'microcorrientes')),
      U(A('exponenciales', 'Exponenciales', [], [], 'exponenciales')),
      U(A('kotz', 'Kotz (corrientes rusas)', ['rusa'], ['5'], 'kotz', RUSAS)),
      U(A('ems', 'EMS', ['rusa'], ['5'], 'ems', RUSAS)),
      U(A('vms', 'VMS', ['rusa'], ['5'], 'vms', RUSAS))] },
    { titulo: 'Otros', agentes: [
      A('ondah', 'Onda H', ['ondah'], ['10'], null),
      U(A('oc', 'Ondas de choque', ['oc'], ['7'], null)),
      U(A('tc', 'Terapia combinada', ['tc'], [], null))] },
    { titulo: 'Alta frecuencia', agentes: [
      U(A('alta-frecuencia', 'Onda corta, microondas y tecarterapia', ['altaf'], [], 'alta-frecuencia'))] }
  ];
})();

function buscarAgente(id) {
  for (const g of AGENTES_GRUPOS) { const a = g.agentes.find(x => x.id === id); if (a) return a; }
  return null;
}

/* filter salta los huecos de la lista (find no): REF_AGENTS tiene uno. */
function porId(lista, id) { return lista.filter(x => x.id === id)[0] || null; }

/* ===== MARCO DEL LABORATORIO (lo usan Agentes y Dolor) ===== */
/* Súbela al cambiar cualquier archivo del laboratorio (y el ?v= de sus scripts en los dos index.html):
   así el navegador no mezcla una página guardada con archivos nuevos. */
const LAB_V = '2';
function marcoLab(labId, titulo) {
  const f = document.createElement('iframe');
  f.className = 'ag-marco'; f.title = titulo; f.src = 'laboratorio/index.html?embed=1&alto=' + window.innerHeight + '&v=' + LAB_V + '#' + labId; /* alto: para que cada esquema quepa en la pantalla */
  return f;
}
/* Abre el mismo módulo solo, ocupando toda la ventana (para proyectar; F11 quita las barras del navegador). */
function enlaceAmpliar(labId) {
  const a = document.createElement('a');
  a.className = 'ag-ampliar'; a.href = 'laboratorio/index.html?solo=1&v=' + LAB_V + '#' + labId; a.target = '_blank'; a.rel = 'noopener';
  a.textContent = '⛶ Abrir a pantalla completa';
  return a;
}
/* Pide al laboratorio la teoría del módulo (en un marco oculto) y la entrega a «alRecibir» una sola vez. */
function pedirTeoria(labId, alRecibir) {
  const f = document.createElement('iframe');
  f.title = 'Cargando teoría'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
  f.style.cssText = 'position:absolute;left:-10000px;top:0;width:1000px;height:600px;border:0;visibility:hidden';
  f.src = 'laboratorio/index.html?embed=1&v=' + LAB_V + '#' + labId;
  function oir(e) {
    if (e.source !== f.contentWindow || !e.data || !e.data.labTeoria) return;
    window.removeEventListener('message', oir); f.remove(); alRecibir(e.data.labTeoria);
  }
  window.addEventListener('message', oir);
  document.body.appendChild(f);
}
/* El laboratorio avisa su altura para que el marco no tenga barra propia. */
if (typeof window !== 'undefined') window.addEventListener('message', function (e) {
  if (!e.data || typeof e.data.labHeight !== 'number') return;
  document.querySelectorAll('iframe.ag-marco').forEach(f => {
    if (e.source === f.contentWindow) f.style.height = Math.max(400, Math.ceil(e.data.labHeight)) + 'px';
  });
});

/* Convierte el texto de contraindicaciones («<strong>Título:</strong> a; b. <strong>…») en bloques con listas.
   Solo separa por «;» fuera de paréntesis, para no partir ninguna condición. */
function bloquesSeguridad(html) {
  const bloques = [], re = /<strong>([\s\S]*?)<\/strong>/g, marcas = [];
  let m;
  while ((m = re.exec(html))) marcas.push({ titulo: m[1], ini: m.index, fin: re.lastIndex });
  const tramos = [];
  if (!marcas.length || html.slice(0, marcas[0].ini).replace(/<br>|\s/g, '')) tramos.push({ titulo: 'Contraindicaciones', texto: html.slice(0, marcas.length ? marcas[0].ini : html.length) });
  marcas.forEach((x, i) => tramos.push({ titulo: x.titulo, texto: html.slice(x.fin, i + 1 < marcas.length ? marcas[i + 1].ini : html.length) }));
  tramos.forEach(t => {
    const texto = t.texto.replace(/<br\s*\/?>/g, ' ').trim().replace(/\.$/, '');
    const items = []; let actual = '', nivel = 0;
    for (const c of texto) {
      if (c === '(') nivel++; if (c === ')') nivel--;
      if (c === ';' && nivel <= 0) { items.push(actual); actual = ''; } else actual += c;
    }
    items.push(actual);
    const limpios = items.map(x => x.trim()).filter(Boolean).map(x => x.charAt(0).toUpperCase() + x.slice(1));
    const titulo = t.titulo.replace(/:\s*$/, '').trim();
    if (limpios.length || titulo) bloques.push({ titulo, items: limpios, precaucion: /precauci/i.test(titulo) });
  });
  return bloques;
}

/* Deja una sola vez cada frase; devuelve los índices de los textos que ya habían aparecido. */
function indicesRepetidos(textos) {
  const vistos = new Set(), sobran = [];
  textos.forEach((t, i) => {
    const clave = String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '');
    if (clave.length < 20) return; /* rótulos cortos pueden repetirse */
    if (vistos.has(clave)) sobran.push(i); else vistos.add(clave);
  });
  return sobran;
}
function quitarRepetidos(raiz) {
  const nodos = [...raiz.querySelectorAll('li, p, tr')];
  indicesRepetidos(nodos.map(n => n.textContent)).forEach(i => nodos[i].remove());
  /* listas, bloques y títulos que quedaron vacíos */
  raiz.querySelectorAll('ul, ol').forEach(l => { if (!l.children.length) l.remove(); });
  [...raiz.querySelectorAll(':scope > h3')].forEach(h => { const c = h.nextElementSibling; if (c && c.tagName === 'DIV' && !c.textContent.trim()) { c.remove(); h.remove(); } });
}

/* ===== CENTRO POR AGENTE — CAPA DOM ===== */
function buildAgentes() {
  const cont = document.getElementById('agentes-content');

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  /* Columnas del tablero: cada una agrupa los índices de AGENTES_GRUPOS. */
  const COLUMNAS = [[0, 2, 6], [1, 3, 5], [4]];
  function lista() {
    cont.innerHTML = '';
    const tablero = el('div', 'ag-tablero');
    COLUMNAS.forEach(indices => {
      const col = el('div', 'ag-columna' + (indices.includes(4) ? ' ancha' : ''));
      indices.forEach(i => {
        const g = AGENTES_GRUPOS[i], caja = el('section', 'ag-bloque'), rej = el('div', 'ag-rejilla');
        caja.appendChild(el('h2', 'ag-grupo', g.titulo));
        g.agentes.forEach(a => {
          const b = el('button', 'ag-card', a.nombre); b.type = 'button'; b.dataset.agente = a.id;
          b.onclick = () => detalle(a);
          rej.appendChild(b);
        });
        caja.appendChild(rej); col.appendChild(caja);
      });
      tablero.appendChild(col);
    });
    cont.appendChild(tablero);
  }

  /* Muestra de las fichas solo los bloques del tema elegido. */
  function ficha(a, caja, tema) {
    if (a.nota && tema === 'resumen') caja.appendChild(el('div', 'note-box ag-nota', a.nota));
    a.fichas.forEach(id => {
      const datos = porId(REF_AGENTS, id), panel = buildRefPanel(datos);
      panel.classList.add('active');
      [...panel.children].forEach(h => { if ((h.dataset.tema || 'parametros') !== tema) h.remove(); });
      const contra = panel.querySelector('.contra-box');
      if (contra) {
        const rejilla = el('div', 'ag-seguridad'); rejilla.dataset.tema = 'seguridad';
        bloquesSeguridad(datos.contra).forEach(b => {
          const caja = el('section', 'ag-seg' + (b.precaucion ? ' prec' : '')), ul = el('ul');
          caja.appendChild(el('h4', '', (b.precaucion ? '⚠ ' : '⛔ ') + b.titulo));
          b.items.forEach(t => { const li = el('li'); li.innerHTML = t; ul.appendChild(li); });
          caja.appendChild(ul); rejilla.appendChild(caja);
        });
        contra.replaceWith(rejilla);
      }
      if (a.fichas.length > 1 && tema !== 'resumen') panel.prepend(el('h3', 'ag-subficha', datos.name));
      caja.appendChild(panel);
    });
  }

  function detalle(a) {
    cont.innerHTML = '';
    const volver = el('button', 'ag-volver', '← Todos los agentes'); volver.type = 'button'; volver.onclick = lista; cont.appendChild(volver);
    cont.appendChild(el('div', 'ag-titulo', a.nombre));

    const vistas = a.fichas.length ? [['resumen', 'Resumen'], ['parametros', 'Parámetros'], ['indicaciones', 'Indicaciones'], ['seguridad', 'Seguridad']] : [['resumen', 'Resumen']];
    let teoria = null; /* cuadros de texto del laboratorio */
    /* El Resumen es un solo texto: cómo actúa, lo explicado en el laboratorio y la evidencia, sin frases repetidas. */
    function resumen(destino) {
      const texto = el('article', 'ag-texto');
      function parte(titulo, html) {
        if (!html) return;
        texto.appendChild(el('h3', '', titulo));
        const cuerpo = el('div'); cuerpo.innerHTML = html; texto.appendChild(cuerpo);
      }
      const datos = a.fichas.map(id => porId(REF_AGENTS, id));
      if (a.nota) texto.appendChild(el('p', 'ag-entrada', a.nota));
      datos.forEach(d => {
        texto.appendChild(el('p', 'ag-entrada', (datos.length > 1 ? d.name + ': ' : '') + d.sub + '.'));
        parte(datos.length > 1 ? 'Cómo actúa: ' + d.name : 'Cómo actúa', d.mecanismo);
      });
      /* sin ficha, el texto incluye también indicaciones y mecanismo del laboratorio */
      (teoria || []).filter(t => !(t.repetido && datos.length)).forEach(t => parte(t.titulo, t.html));
      datos.forEach(d => parte(datos.length > 1 ? 'Evidencia: ' + d.name : 'Evidencia', d.evidencia));
      quitarRepetidos(texto);
      destino.appendChild(texto);
    }
    if (a.lab) vistas.push(['lab', 'Laboratorio']);
    const barra = el('div', 'ag-vistas'), caja = el('div', 'ag-caja');
    function ver(v) {
      caja.innerHTML = ''; caja.dataset.tema = v;
      [...barra.children].forEach(b => { const on = b.dataset.vista === v; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
      if (v === 'resumen') { resumen(caja); return; }
      if (v !== 'lab') { ficha(a, caja, v); return; }
      caja.appendChild(enlaceAmpliar(a.lab));
      caja.appendChild(marcoLab(a.lab, 'Laboratorio: ' + a.nombre));
    }
    vistas.forEach(([v, t]) => { const b = el('button', 'ag-vista', t); b.type = 'button'; b.dataset.vista = v; b.onclick = () => ver(v); barra.appendChild(b); });
    cont.appendChild(barra); cont.appendChild(caja);
    ver(vistas[0][0]);
    if (a.lab) pedirTeoria(a.lab, bloques => {
      teoria = bloques;
      if (barra.isConnected && caja.dataset.tema === 'resumen') ver('resumen');
    });
    window.scrollTo(0, 0);
  }

  lista();
}

if (typeof module !== 'undefined') module.exports = { AGENTES_GRUPOS, buscarAgente, porId, bloquesSeguridad, indicesRepetidos };
