/* ===== CENTRO POR AGENTE =====
   Une, por agente, la ficha de Referencia (y su mecanismo) con el módulo del Laboratorio.
   fichas = ids de REF_AGENTS · mecs = num de MECHS · lab = id del módulo (o null). */
const AGENTES_GRUPOS = (function () {
  function A(id, nombre, fichas, mecs, lab, nota) { return { id: id, nombre: nombre, fichas: fichas, mecs: mecs, lab: lab, nota: nota || '' }; }
  const TERMO = 'La ficha es compartida: termoterapia (calor, frío y parafina) en un solo texto.';
  const RUSAS = 'La ficha es compartida: «Corrientes rusas (EMS)» cubre Kotz, EMS y VMS.';
  return [
    { titulo: 'Calor y frío', agentes: [
      A('chc', 'Compresas calientes (CHC)', ['termo'], ['13'], 'chc', TERMO),
      A('parafina', 'Parafina', [], [], 'parafina'),
      A('crioterapia', 'Crioterapia', ['termo'], ['13'], 'crioterapia', TERMO)] },
    { titulo: 'Luz y agua', agentes: [
      A('fototerapia', 'Fototerapia (IR y UV)', ['ir', 'uv'], ['14', '15'], 'fototerapia'),
      A('hidroterapia', 'Hidroterapia', ['hidro'], ['16'], 'hidroterapia')] },
    { titulo: 'Ultrasonido y láser', agentes: [
      A('ultrasonido', 'Ultrasonido', ['us'], ['3'], 'ultrasonido'),
      A('laser', 'Láser', ['laser'], ['4'], 'laser')] },
    { titulo: 'Magnetoterapia', agentes: [
      A('magneto', 'Magnetoterapia', ['mag'], ['6'], 'magneto')] },
    { titulo: 'Electroterapia', agentes: [
      A('tens', 'TENS', ['tens'], ['1'], 'tens'),
      A('interferencial', 'Interferencial', ['inter'], ['2'], 'interferencial'),
      A('galvanica', 'Galvánica y Trabert', ['galv', 'trabert'], ['8', '12'], 'galvanica'),
      A('diadinamicas', 'Diadinámicas', ['diad'], ['9'], 'diadinamicas'),
      A('alto-voltaje', 'Alto voltaje (CPAV)', ['hvpc'], ['11'], 'alto-voltaje'),
      A('microcorrientes', 'Microcorrientes', [], [], 'microcorrientes'),
      A('exponenciales', 'Exponenciales', [], [], 'exponenciales'),
      A('kotz', 'Kotz (corrientes rusas)', ['rusa'], ['5'], 'kotz', RUSAS),
      A('ems', 'EMS', ['rusa'], ['5'], 'ems', RUSAS),
      A('vms', 'VMS', ['rusa'], ['5'], 'vms', RUSAS),
      A('analgesia', '¿Cómo quita el dolor la corriente?', [], [], 'analgesia')] },
    { titulo: 'Otros', agentes: [
      A('ondah', 'Onda H', ['ondah'], ['10'], null),
      A('oc', 'Ondas de choque', ['oc'], ['7'], null),
      A('tc', 'Terapia combinada', ['tc'], [], null)] }
  ];
})();

function buscarAgente(id) {
  for (const g of AGENTES_GRUPOS) { const a = g.agentes.find(x => x.id === id); if (a) return a; }
  return null;
}

/* filter salta los huecos de la lista (find no): REF_AGENTS tiene uno. */
function porId(lista, id) { return lista.filter(x => x.id === id)[0] || null; }

/* ===== CENTRO POR AGENTE — CAPA DOM ===== */
function buildAgentes() {
  const cont = document.getElementById('agentes-content');
  let marco = null;

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  /* El laboratorio avisa su altura para que el marco no tenga barra propia. */
  window.addEventListener('message', function (e) {
    if (marco && e.source === marco.contentWindow && e.data && typeof e.data.labHeight === 'number')
      marco.style.height = Math.max(400, Math.ceil(e.data.labHeight)) + 'px';
  });

  function lista() {
    marco = null; cont.innerHTML = '';
    const COLORES = ['coral', 'blue', 'teal', 'purple', 'indigo', 'gray']; /* un color por grupo */
    AGENTES_GRUPOS.forEach((g, i) => {
      const color = 'var(--' + COLORES[i % COLORES.length] + ')';
      const titulo = el('div', 'ag-grupo', g.titulo); titulo.style.setProperty('--ag-color', color); cont.appendChild(titulo);
      const rej = el('div', 'ag-rejilla'); rej.style.setProperty('--ag-color', color);
      g.agentes.forEach(a => {
        const b = el('button', 'ag-card'); b.type = 'button'; b.dataset.agente = a.id;
        b.appendChild(el('span', 'ag-nombre', a.nombre));
        b.appendChild(el('span', 'ag-que', a.fichas.length && a.lab ? 'Ficha y laboratorio' : (a.lab ? 'Solo laboratorio' : 'Solo ficha')));
        b.onclick = () => detalle(a);
        rej.appendChild(b);
      });
      cont.appendChild(rej);
    });
  }

  function ficha(a, caja) {
    if (a.nota) caja.appendChild(el('div', 'note-box ag-nota', a.nota));
    a.fichas.forEach(id => {
      const panel = buildRefPanel(porId(REF_AGENTS, id));
      panel.classList.add('active');
      caja.appendChild(panel);
    });
    a.mecs.forEach(n => {
      const m = MECHS.find(x => x.num === n), card = el('div', 'mech-card'), hdr = el('div', 'mech-header'), body = el('div', 'mech-body');
      hdr.appendChild(el('div', 'mech-name', m.name)); body.innerHTML = m.body;
      card.appendChild(hdr); card.appendChild(body); caja.appendChild(card);
    });
  }

  function detalle(a) {
    marco = null; cont.innerHTML = '';
    const volver = el('button', 'ag-volver', '← Todos los agentes'); volver.type = 'button'; volver.onclick = lista; cont.appendChild(volver);
    cont.appendChild(el('div', 'ag-titulo', a.nombre));
    if (a.fichas.length && a.lab)
      cont.appendChild(el('div', 'ag-aviso', '⚠ La ficha y el laboratorio difieren en algunos valores; pendiente de revisión.'));
    else cont.appendChild(el('div', 'ag-falta', a.lab ? 'Este agente todavía no tiene ficha en la guía.' : 'Este agente todavía no tiene módulo en el laboratorio.'));

    const vistas = [];
    if (a.fichas.length) vistas.push(['ficha', 'Ficha']);
    if (a.lab) vistas.push(['lab', 'Laboratorio']);
    const barra = el('div', 'ag-vistas'), caja = el('div', 'ag-caja');
    function ver(v) {
      marco = null; caja.innerHTML = '';
      [...barra.children].forEach(b => b.classList.toggle('active', b.dataset.vista === v));
      if (v === 'ficha') { ficha(a, caja); return; }
      marco = el('iframe', 'ag-marco'); marco.title = 'Laboratorio: ' + a.nombre;
      marco.src = 'laboratorio/index.html?embed=1#' + a.lab;
      caja.appendChild(marco);
    }
    vistas.forEach(([v, t]) => { const b = el('button', 'ag-vista', t); b.type = 'button'; b.dataset.vista = v; b.onclick = () => ver(v); barra.appendChild(b); });
    cont.appendChild(barra); cont.appendChild(caja);
    ver(vistas[0][0]);
    window.scrollTo(0, 0);
  }

  lista();
}

if (typeof module !== 'undefined') module.exports = { AGENTES_GRUPOS, buscarAgente, porId };
