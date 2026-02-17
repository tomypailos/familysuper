/**
 * FamilyCart — app.js
 * Aplicación de gestión de compras familiares
 * Stack: Vanilla JS + localStorage
 * Sin dependencias externas
 */

'use strict';

// =============================================
// ESTADO GLOBAL
// =============================================

const estado = {
  usuarioActual: null,
  mesActual: new Date().getMonth(),
  anioActual: new Date().getFullYear(),
};

// =============================================
// CONSTANTES
// =============================================

const AVATARES = ['😊','👨','👩','👦','👧','👴','👵','🧑','👱','🧔','👸','🤴'];

const CATEGORIAS_DEFAULT = [
  'Alimentos', 'Bebidas', 'Limpieza', 'Higiene',
  'Carnes', 'Verdulería', 'Lácteos', 'Panadería',
  'Congelados', 'Mascotas', 'Bebé', 'Otros'
];

const SUPERMERCADOS_DEFAULT = [
  'Carrefour', 'Disco', 'Jumbo', 'La Anónima',
  'Coto', 'Día', 'Vea', 'Walmart', 'Changomas', 'Otro'
];

const COLORES_GRAFICO = [
  '#2d6a4f', '#40916c', '#52b788', '#74c69d',
  '#f4a261', '#e76f51', '#457b9d', '#7209b7',
  '#e63946', '#a8dadc', '#f1faee', '#1d3557'
];

const MESES = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
];

// =============================================
// PERSISTENCIA — LocalStorage
// =============================================

/**
 * Obtiene un valor de localStorage parseado
 * @param {string} clave 
 * @param {*} valorDefault 
 */
function leerLS(clave, valorDefault = null) {
  try {
    const valor = localStorage.getItem(clave);
    return valor !== null ? JSON.parse(valor) : valorDefault;
  } catch (e) {
    console.error('Error leyendo localStorage:', clave, e);
    return valorDefault;
  }
}

/**
 * Guarda un valor en localStorage como JSON
 * @param {string} clave 
 * @param {*} valor 
 */
function guardarLS(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (e) {
    console.error('Error guardando en localStorage:', clave, e);
    mostrarToast('Error al guardar datos. ¿Almacenamiento lleno?', 'error');
  }
}

// Getters y setters de entidades
const getIntegrantes = () => leerLS('fc_integrantes', []);
const setIntegrantes = (data) => guardarLS('fc_integrantes', data);

const getCompras = () => leerLS('fc_compras', []);
const setCompras = (data) => guardarLS('fc_compras', data);

const getTickets = () => leerLS('fc_tickets', []);
const setTickets = (data) => guardarLS('fc_tickets', data);

const getListaCompras = () => leerLS('fc_lista', []);
const setListaCompras = (data) => guardarLS('fc_lista', data);

const getCategorias = () => leerLS('fc_categorias', CATEGORIAS_DEFAULT);
const setCategorias = (data) => guardarLS('fc_categorias', data);

const getSupermercados = () => leerLS('fc_supermercados', SUPERMERCADOS_DEFAULT);
const setSupermercados = (data) => guardarLS('fc_supermercados', data);

const getConfig = () => leerLS('fc_config', { modoOscuro: false });
const setConfig = (data) => guardarLS('fc_config', data);

// =============================================
// UTILIDADES GENERALES
// =============================================

/** Genera un ID único */
function generarId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
}

/** Formatea un número como moneda argentina */
function formatearPeso(numero) {
  return '$' + Number(numero || 0).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/** Formatea una fecha ISO a formato legible */
function formatearFecha(fechaISO) {
  if (!fechaISO) return '—';
  const [anio, mes, dia] = fechaISO.split('-');
  return `${dia}/${mes}/${anio}`;
}

/** Devuelve la fecha actual en formato YYYY-MM-DD */
function fechaHoy() {
  const hoy = new Date();
  return hoy.toISOString().split('T')[0];
}

/** Genera emoji de categoría */
function emojiCategoria(categoria) {
  const map = {
    'Alimentos': '🍽️', 'Bebidas': '🥤', 'Limpieza': '🧹', 'Higiene': '🧴',
    'Carnes': '🥩', 'Verdulería': '🥦', 'Lácteos': '🧀', 'Panadería': '🍞',
    'Congelados': '🧊', 'Mascotas': '🐾', 'Bebé': '👶', 'Otros': '📦'
  };
  return map[categoria] || '📦';
}

/** Sanitiza un string para evitar XSS */
function sanitizar(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

// =============================================
// TOAST NOTIFICACIONES
// =============================================

function mostrarToast(mensaje, tipo = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${tipo}`;
  toast.textContent = mensaje;
  container.appendChild(toast);
  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 3000);
}

// =============================================
// MODAL GENÉRICO
// =============================================

function abrirModal(titulo, htmlCuerpo) {
  document.getElementById('modal-titulo').textContent = titulo;
  document.getElementById('modal-cuerpo').innerHTML = htmlCuerpo;
  document.getElementById('modal-overlay').classList.remove('oculto');
  document.body.style.overflow = 'hidden';
}

function cerrarModal() {
  document.getElementById('modal-overlay').classList.add('oculto');
  document.body.style.overflow = '';
}

function cerrarModalSiOverlay(event) {
  if (event.target === document.getElementById('modal-overlay')) {
    cerrarModal();
  }
}

// =============================================
// TABS NAVEGACIÓN
// =============================================

function cambiarTab(tabId) {
  // Ocultar todas las secciones
  document.querySelectorAll('.tab-seccion').forEach(s => s.classList.remove('activo'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('activo'));

  // Mostrar la seleccionada
  document.getElementById(`tab-${tabId}`)?.classList.add('activo');
  document.querySelector(`[data-tab="${tabId}"]`)?.classList.add('activo');

  // Refrescar contenido según tab
  switch (tabId) {
    case 'inicio': actualizarDashboard(); break;
    case 'compras': renderizarCompras(); break;
    case 'tickets': renderizarTickets(); break;
    case 'balance': recalcularBalance(); break;
    case 'lista': renderizarLista(); break;
    case 'config': renderizarConfig(); break;
  }
}

// =============================================
// SELECTOR MES
// =============================================

function cambiarMes(delta) {
  estado.mesActual += delta;
  if (estado.mesActual < 0) { estado.mesActual = 11; estado.anioActual--; }
  if (estado.mesActual > 11) { estado.mesActual = 0; estado.anioActual++; }
  document.getElementById('mes-actual-label').textContent =
    `${MESES[estado.mesActual]} ${estado.anioActual}`;
  actualizarDashboard();
}

function comprasDelMes() {
  return getCompras().filter(c => {
    if (!c.fecha) return false;
    const [anio, mes] = c.fecha.split('-').map(Number);
    return anio === estado.anioActual && mes === estado.mesActual + 1;
  });
}

// =============================================
// PANTALLA DE BIENVENIDA / SELECCIÓN USUARIO
// =============================================

function inicializarSplash() {
  const integrantes = getIntegrantes();
  const lista = document.getElementById('lista-usuarios-splash');
  lista.innerHTML = '';

  if (integrantes.length === 0) {
    lista.innerHTML = '<p style="color:rgba(255,255,255,0.7);text-align:center;margin-bottom:16px">No hay integrantes aún.<br>Agregá el primero para comenzar.</p>';
    return;
  }

  integrantes.forEach(integrante => {
    const btn = document.createElement('button');
    btn.className = 'btn-usuario-splash';
    btn.innerHTML = `
      <span class="usuario-splash-avatar">${integrante.avatar || '😊'}</span>
      <span class="usuario-splash-info">
        <span class="usuario-splash-nombre">${sanitizar(integrante.nombre)}</span>
        <span class="usuario-splash-detalle">${integrante.tieneIngreso ? formatearPeso(integrante.ingreso) + '/mes' : 'Sin ingreso registrado'}</span>
      </span>
    `;
    btn.onclick = () => seleccionarUsuario(integrante.id);
    lista.appendChild(btn);
  });
}

function seleccionarUsuario(usuarioId) {
  const integrantes = getIntegrantes();
  const usuario = integrantes.find(i => i.id === usuarioId);
  if (!usuario) return;

  estado.usuarioActual = usuario;
  document.getElementById('header-nombre-usuario').textContent = usuario.nombre;
  document.getElementById('header-avatar-usuario').textContent = usuario.avatar || '😊';

  // Transición
  const splash = document.getElementById('pantalla-bienvenida');
  splash.style.transition = 'opacity 0.4s ease';
  splash.style.opacity = '0';
  setTimeout(() => {
    splash.classList.add('oculto');
    document.getElementById('app').classList.remove('oculto');
    cambiarTab('inicio');
    aplicarConfiguracion();
  }, 400);
}

function cerrarSesion() {
  estado.usuarioActual = null;
  document.getElementById('app').classList.add('oculto');
  const splash = document.getElementById('pantalla-bienvenida');
  splash.classList.remove('oculto');
  splash.style.opacity = '1';
  inicializarSplash();
}

function abrirModalNuevoUsuarioInicial() {
  abrirModalIntegrante(null, true);
}

// =============================================
// GESTIÓN DE INTEGRANTES
// =============================================

function calcularPorcentajes(integrantes) {
  const totalIngresos = integrantes.reduce((sum, i) =>
    sum + (i.tieneIngreso ? (i.ingreso || 0) : 0), 0);

  return integrantes.map(i => ({
    ...i,
    porcentaje: totalIngresos > 0 && i.tieneIngreso
      ? ((i.ingreso || 0) / totalIngresos) * 100
      : 0
  }));
}

function abrirModalIntegrante(id = null, desdeInicio = false) {
  const integrantes = getIntegrantes();
  const edicion = id ? integrantes.find(i => i.id === id) : null;

  const avatarActual = edicion?.avatar || '😊';
  const avatarHTML = AVATARES.map(a =>
    `<span class="avatar-opcion${a === avatarActual ? ' seleccionado' : ''}" onclick="seleccionarAvatar(this, '${a}')">${a}</span>`
  ).join('');

  const html = `
    <div class="campo-form">
      <label>Nombre</label>
      <input type="text" id="inp-nombre" placeholder="Nombre del integrante" value="${sanitizar(edicion?.nombre || '')}" maxlength="30" />
    </div>
    <div class="campo-form">
      <label>Avatar</label>
      <div class="avatar-selector" id="avatar-selector">
        ${avatarHTML}
      </div>
      <input type="hidden" id="inp-avatar" value="${avatarActual}" />
    </div>
    <div class="campo-form">
      <label class="checkbox-custom">
        <input type="checkbox" id="inp-tiene-ingreso" ${edicion?.tieneIngreso ? 'checked' : ''} onchange="toggleIngresoForm()" />
        <span>Tiene ingreso mensual</span>
      </label>
    </div>
    <div class="campo-form" id="campo-ingreso" style="${!edicion?.tieneIngreso ? 'display:none' : ''}">
      <label>Ingreso mensual ($)</label>
      <input type="number" id="inp-ingreso" placeholder="0" value="${edicion?.ingreso || ''}" min="0" step="100" />
    </div>
    <button class="btn-guardar" onclick="guardarIntegrante('${id || ''}', ${desdeInicio})">
      ${edicion ? '✏️ Guardar cambios' : '➕ Agregar integrante'}
    </button>
    ${edicion ? `<button class="btn-cancelar" onclick="confirmarEliminarIntegrante('${id}')">🗑️ Eliminar integrante</button>` : ''}
    <button class="btn-cancelar" onclick="cerrarModal()">Cancelar</button>
  `;

  abrirModal(edicion ? 'Editar integrante' : 'Nuevo integrante', html);
}

function seleccionarAvatar(el, avatar) {
  document.querySelectorAll('.avatar-opcion').forEach(a => a.classList.remove('seleccionado'));
  el.classList.add('seleccionado');
  document.getElementById('inp-avatar').value = avatar;
}

function toggleIngresoForm() {
  const tiene = document.getElementById('inp-tiene-ingreso').checked;
  document.getElementById('campo-ingreso').style.display = tiene ? '' : 'none';
}

function guardarIntegrante(id, desdeInicio) {
  const nombre = document.getElementById('inp-nombre').value.trim();
  const avatar = document.getElementById('inp-avatar').value;
  const tieneIngreso = document.getElementById('inp-tiene-ingreso').checked;
  const ingreso = parseFloat(document.getElementById('inp-ingreso').value) || 0;

  if (!nombre) { mostrarToast('Ingresá un nombre', 'error'); return; }

  const integrantes = getIntegrantes();

  if (id) {
    const idx = integrantes.findIndex(i => i.id === id);
    if (idx !== -1) {
      integrantes[idx] = { ...integrantes[idx], nombre, avatar, tieneIngreso, ingreso };
    }
  } else {
    integrantes.push({ id: generarId(), nombre, avatar, tieneIngreso, ingreso });
  }

  setIntegrantes(integrantes);
  cerrarModal();
  mostrarToast(id ? 'Integrante actualizado' : 'Integrante agregado', 'exito');

  if (desdeInicio) {
    inicializarSplash();
  } else {
    renderizarConfig();
  }
}

function confirmarEliminarIntegrante(id) {
  if (!confirm('¿Eliminar este integrante? Sus compras asociadas quedarán sin pagador.')) return;
  const integrantes = getIntegrantes().filter(i => i.id !== id);
  setIntegrantes(integrantes);
  cerrarModal();
  mostrarToast('Integrante eliminado', 'info');
  renderizarConfig();
}

// =============================================
// GESTIÓN DE COMPRAS
// =============================================

function abrirModalCompra(id = null) {
  const compras = getCompras();
  const integrantes = getIntegrantes();
  const categorias = getCategorias();
  const supermercados = getSupermercados();
  const edicion = id ? compras.find(c => c.id === id) : null;

  const opcionesIntegrantes = integrantes.map(i =>
    `<option value="${i.id}" ${edicion?.pagadorId === i.id ? 'selected' : ''}>${sanitizar(i.nombre)}</option>`
  ).join('');

  const opcionesParaQuien = `
    <option value="todos" ${!edicion?.paraQuienId || edicion?.paraQuienId === 'todos' ? 'selected' : ''}>Todos</option>
    ${integrantes.map(i =>
      `<option value="${i.id}" ${edicion?.paraQuienId === i.id ? 'selected' : ''}>${sanitizar(i.nombre)}</option>`
    ).join('')}
  `;

  const opcionesCategorias = categorias.map(c =>
    `<option value="${c}" ${edicion?.categoria === c ? 'selected' : ''}>${c}</option>`
  ).join('');

  const opcionesSuperma = supermercados.map(s =>
    `<option value="${s}" ${edicion?.supermercado === s ? 'selected' : ''}>${s}</option>`
  ).join('');

  const tickets = getTickets();
  const opcionesTickets = `
    <option value="">Sin ticket</option>
    ${tickets.map(t =>
      `<option value="${t.id}" ${edicion?.ticketId === t.id ? 'selected' : ''}>🧾 ${sanitizar(t.nombre)}</option>`
    ).join('')}
  `;

  const html = `
    <div class="campo-form-fila">
      <div class="campo-form">
        <label>Fecha</label>
        <input type="date" id="inp-fecha" value="${edicion?.fecha || fechaHoy()}" />
      </div>
      <div class="campo-form">
        <label>Supermercado</label>
        <select id="inp-superma">${opcionesSuperma}</select>
      </div>
    </div>
    <div class="campo-form">
      <label>Producto</label>
      <input type="text" id="inp-producto" placeholder="Ej: Fideos Don Satur" value="${sanitizar(edicion?.producto || '')}" maxlength="60" />
    </div>
    <div class="campo-form-fila">
      <div class="campo-form">
        <label>Categoría</label>
        <select id="inp-categoria">${opcionesCategorias}</select>
      </div>
      <div class="campo-form">
        <label>Cantidad</label>
        <input type="number" id="inp-cantidad" value="${edicion?.cantidad || 1}" min="0.1" step="0.1" />
      </div>
    </div>
    <div class="campo-form">
      <label>Precio total ($)</label>
      <input type="number" id="inp-precio" placeholder="0.00" value="${edicion?.precio || ''}" min="0" step="0.01" />
    </div>
    <div class="campo-form-fila">
      <div class="campo-form">
        <label>¿Quién pagó?</label>
        <select id="inp-pagador">${opcionesIntegrantes}</select>
      </div>
      <div class="campo-form">
        <label>¿Para quién?</label>
        <select id="inp-para-quien">${opcionesParaQuien}</select>
      </div>
    </div>
    <div class="campo-form">
      <label>Ticket asociado</label>
      <select id="inp-ticket">${opcionesTickets}</select>
    </div>
    <button class="btn-guardar" onclick="guardarCompra('${id || ''}')">
      ${edicion ? '✏️ Guardar cambios' : '➕ Registrar compra'}
    </button>
    ${edicion ? `<button class="btn-cancelar" style="color:var(--color-peligro)" onclick="eliminarCompra('${id}')">🗑️ Eliminar</button>` : ''}
    <button class="btn-cancelar" onclick="cerrarModal()">Cancelar</button>
  `;

  abrirModal(edicion ? 'Editar compra' : 'Nueva compra', html);
}

function guardarCompra(id) {
  const fecha = document.getElementById('inp-fecha').value;
  const supermercado = document.getElementById('inp-superma').value;
  const producto = document.getElementById('inp-producto').value.trim();
  const categoria = document.getElementById('inp-categoria').value;
  const cantidad = parseFloat(document.getElementById('inp-cantidad').value) || 1;
  const precio = parseFloat(document.getElementById('inp-precio').value);
  const pagadorId = document.getElementById('inp-pagador').value;
  const paraQuienId = document.getElementById('inp-para-quien').value;
  const ticketId = document.getElementById('inp-ticket').value;

  if (!producto) { mostrarToast('Ingresá el nombre del producto', 'error'); return; }
  if (!precio || precio <= 0) { mostrarToast('Ingresá un precio válido', 'error'); return; }
  if (!pagadorId) { mostrarToast('Seleccioná quién pagó', 'error'); return; }

  const compras = getCompras();
  const nuevaCompra = { fecha, supermercado, producto, categoria, cantidad, precio, pagadorId, paraQuienId, ticketId: ticketId || null };

  if (id) {
    const idx = compras.findIndex(c => c.id === id);
    if (idx !== -1) compras[idx] = { ...compras[idx], ...nuevaCompra };
  } else {
    compras.push({ id: generarId(), ...nuevaCompra });
  }

  setCompras(compras);
  cerrarModal();
  mostrarToast(id ? 'Compra actualizada ✓' : 'Compra registrada ✓', 'exito');
  renderizarCompras();
  if (document.getElementById('tab-inicio').classList.contains('activo')) actualizarDashboard();
}

function eliminarCompra(id) {
  if (!confirm('¿Eliminar esta compra?')) return;
  const compras = getCompras().filter(c => c.id !== id);
  setCompras(compras);
  cerrarModal();
  mostrarToast('Compra eliminada', 'info');
  renderizarCompras();
}

let _comprasFiltradas = null;

function filtrarCompras() {
  const busqueda = document.getElementById('filtro-busqueda')?.value.toLowerCase() || '';
  const categoria = document.getElementById('filtro-categoria')?.value || '';
  const persona = document.getElementById('filtro-persona')?.value || '';

  const compras = getCompras().filter(c => {
    const okBusqueda = !busqueda || c.producto?.toLowerCase().includes(busqueda);
    const okCategoria = !categoria || c.categoria === categoria;
    const okPersona = !persona || c.pagadorId === persona;
    return okBusqueda && okCategoria && okPersona;
  });

  _comprasFiltradas = compras;
  renderizarListaCompras(compras);
}

function renderizarCompras() {
  // Poblar filtros
  const categorias = getCategorias();
  const integrantes = getIntegrantes();
  const selCat = document.getElementById('filtro-categoria');
  const selPer = document.getElementById('filtro-persona');

  if (selCat) {
    const valActual = selCat.value;
    selCat.innerHTML = '<option value="">Todas las categorías</option>' +
      categorias.map(c => `<option value="${c}" ${c === valActual ? 'selected' : ''}>${c}</option>`).join('');
  }

  if (selPer) {
    const valActual = selPer.value;
    selPer.innerHTML = '<option value="">Todas las personas</option>' +
      integrantes.map(i => `<option value="${i.id}" ${i.id === valActual ? 'selected' : ''}>${sanitizar(i.nombre)}</option>`).join('');
  }

  filtrarCompras();
}

function renderizarListaCompras(compras) {
  const contenedor = document.getElementById('lista-compras');
  if (!contenedor) return;

  // Ordenar por fecha DESC
  compras = [...compras].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));

  if (compras.length === 0) {
    contenedor.innerHTML = `
      <div class="estado-vacio">
        <span class="estado-vacio-icono">🛒</span>
        <p>No hay compras que coincidan.<br>¡Agregá la primera!</p>
      </div>`;
    return;
  }

  const integrantes = getIntegrantes();
  const mapaIntegrantes = Object.fromEntries(integrantes.map(i => [i.id, i]));

  contenedor.innerHTML = compras.map(c => {
    const pagador = mapaIntegrantes[c.pagadorId];
    const paraQuien = c.paraQuienId === 'todos' ? 'Para todos' :
      (mapaIntegrantes[c.paraQuienId]?.nombre || 'Desconocido');

    return `
      <div class="compra-item">
        <span class="compra-item-icono">${emojiCategoria(c.categoria)}</span>
        <div class="compra-item-info">
          <div class="compra-item-nombre">${sanitizar(c.producto)}</div>
          <div class="compra-item-meta">
            ${formatearFecha(c.fecha)} · ${sanitizar(c.supermercado || '')} · 
            <span class="badge badge-verde">${sanitizar(c.categoria || '')}</span>
            ${c.ticketId ? '🧾' : ''}
          </div>
          <div class="compra-item-meta">
            Pagó: <b>${sanitizar(pagador?.nombre || '?')}</b> · ${sanitizar(paraQuien)}
            · Cant: ${c.cantidad}
          </div>
        </div>
        <div>
          <div class="compra-item-precio">${formatearPeso(c.precio)}</div>
          <div class="compra-item-acciones">
            <button class="btn-icono" onclick="abrirModalCompra('${c.id}')" title="Editar">✏️</button>
            <button class="btn-icono peligro" onclick="eliminarCompraDirecto('${c.id}')" title="Eliminar">🗑️</button>
          </div>
        </div>
      </div>`;
  }).join('');
}

function eliminarCompraDirecto(id) {
  if (!confirm('¿Eliminar esta compra?')) return;
  const compras = getCompras().filter(c => c.id !== id);
  setCompras(compras);
  mostrarToast('Compra eliminada', 'info');
  renderizarCompras();
}

// =============================================
// GESTIÓN DE TICKETS
// =============================================

function abrirModalTicket(id = null) {
  const tickets = getTickets();
  const edicion = id ? tickets.find(t => t.id === id) : null;

  const html = `
    <div class="campo-form">
      <label>Nombre del ticket</label>
      <input type="text" id="inp-ticket-nombre" placeholder="Ej: Carrefour 12/11" value="${sanitizar(edicion?.nombre || '')}" maxlength="50" />
    </div>
    <div class="campo-form">
      <label>Fecha</label>
      <input type="date" id="inp-ticket-fecha" value="${edicion?.fecha || fechaHoy()}" />
    </div>
    <div class="campo-form">
      <label>Monto total ($)</label>
      <input type="number" id="inp-ticket-monto" placeholder="0.00" value="${edicion?.monto || ''}" min="0" step="0.01" />
    </div>
    <div class="campo-form">
      <label>Imagen del ticket</label>
      <input type="file" id="inp-ticket-imagen" accept="image/*" onchange="previsualizarTicket(event)" style="margin-bottom:8px" />
      <div id="preview-ticket" style="margin-top:8px">
        ${edicion?.imagenBase64 ? `<img src="${edicion.imagenBase64}" style="max-height:160px;border-radius:8px;width:100%;object-fit:cover" />` : ''}
      </div>
    </div>
    <button class="btn-guardar" onclick="guardarTicket('${id || ''}')">
      ${edicion ? '✏️ Guardar cambios' : '📸 Guardar ticket'}
    </button>
    ${edicion ? `<button class="btn-cancelar" style="color:var(--color-peligro)" onclick="eliminarTicket('${id}')">🗑️ Eliminar ticket</button>` : ''}
    <button class="btn-cancelar" onclick="cerrarModal()">Cancelar</button>
  `;

  abrirModal(edicion ? 'Editar ticket' : 'Nuevo ticket', html);
}

function previsualizarTicket(event) {
  const archivo = event.target.files[0];
  if (!archivo) return;

  // Verificar tamaño (max 3MB en Base64 = ~2.25MB original)
  if (archivo.size > 2.25 * 1024 * 1024) {
    mostrarToast('La imagen es muy grande. Máximo 2MB.', 'error');
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const preview = document.getElementById('preview-ticket');
    if (preview) {
      preview.innerHTML = `<img src="${e.target.result}" style="max-height:160px;border-radius:8px;width:100%;object-fit:cover" />`;
    }
  };
  reader.readAsDataURL(archivo);
}

function guardarTicket(id) {
  const nombre = document.getElementById('inp-ticket-nombre').value.trim();
  const fecha = document.getElementById('inp-ticket-fecha').value;
  const monto = parseFloat(document.getElementById('inp-ticket-monto').value) || 0;
  const archivoInput = document.getElementById('inp-ticket-imagen');
  const archivo = archivoInput?.files[0];

  if (!nombre) { mostrarToast('Ingresá un nombre para el ticket', 'error'); return; }

  const tickets = getTickets();

  const procesarGuardado = (imagenBase64) => {
    if (id) {
      const idx = tickets.findIndex(t => t.id === id);
      if (idx !== -1) {
        tickets[idx] = {
          ...tickets[idx],
          nombre, fecha, monto,
          imagenBase64: imagenBase64 || tickets[idx].imagenBase64
        };
      }
    } else {
      tickets.push({ id: generarId(), nombre, fecha, monto, imagenBase64: imagenBase64 || null });
    }
    setTickets(tickets);
    cerrarModal();
    mostrarToast('Ticket guardado ✓', 'exito');
    renderizarTickets();
  };

  if (archivo) {
    const reader = new FileReader();
    reader.onload = (e) => procesarGuardado(e.target.result);
    reader.readAsDataURL(archivo);
  } else {
    procesarGuardado(null);
  }
}

function eliminarTicket(id) {
  if (!confirm('¿Eliminar este ticket?')) return;
  setTickets(getTickets().filter(t => t.id !== id));
  cerrarModal();
  mostrarToast('Ticket eliminado', 'info');
  renderizarTickets();
}

function renderizarTickets() {
  const contenedor = document.getElementById('lista-tickets');
  if (!contenedor) return;

  const tickets = getTickets();

  if (tickets.length === 0) {
    contenedor.innerHTML = `
      <div class="estado-vacio" style="grid-column:1/-1">
        <span class="estado-vacio-icono">🧾</span>
        <p>No hay tickets cargados.<br>Subí una foto de tu comprobante.</p>
      </div>`;
    return;
  }

  contenedor.innerHTML = tickets.map(t => `
    <div class="ticket-item" onclick="verTicket('${t.id}')">
      ${t.imagenBase64
        ? `<img src="${t.imagenBase64}" class="ticket-imagen" alt="Ticket" loading="lazy" />`
        : `<div class="ticket-sin-imagen">🧾</div>`
      }
      <div class="ticket-info">
        <div class="ticket-nombre">${sanitizar(t.nombre)}</div>
        <div class="ticket-fecha">${formatearFecha(t.fecha)}</div>
        <div class="ticket-monto">${formatearPeso(t.monto)}</div>
      </div>
      <div class="ticket-acciones" onclick="event.stopPropagation()">
        <button class="btn-ticket-accion" onclick="abrirModalTicket('${t.id}')">✏️</button>
        <button class="btn-ticket-accion" onclick="eliminarTicket('${t.id}')">🗑️</button>
      </div>
    </div>
  `).join('');
}

function verTicket(id) {
  const ticket = getTickets().find(t => t.id === id);
  if (!ticket) return;

  if (ticket.imagenBase64) {
    document.getElementById('modal-imagen-src').src = ticket.imagenBase64;
    document.getElementById('modal-imagen').classList.remove('oculto');
  } else {
    abrirModalTicket(id);
  }
}

function cerrarModalImagen() {
  document.getElementById('modal-imagen').classList.add('oculto');
  document.getElementById('modal-imagen-src').src = '';
}

// =============================================
// BALANCE Y REPARTO DE GASTOS
// =============================================

function getModoReparto() {
  const seleccionado = document.querySelector('input[name="modo-reparto"]:checked');
  return seleccionado?.value || 'igualitario';
}

function calcularBalance(compras, integrantes, modo) {
  const total = compras.reduce((sum, c) => sum + (c.precio || 0), 0);

  // Calcular cuánto debería pagar cada uno
  let cuotasPorPersona = {};
  const conIngresos = integrantes.filter(i => i.tieneIngreso && i.ingreso > 0);
  const totalIngresos = conIngresos.reduce((s, i) => s + i.ingreso, 0);

  integrantes.forEach(i => {
    if (modo === 'igualitario') {
      cuotasPorPersona[i.id] = total / integrantes.length;
    } else {
      // Proporcional a ingresos — quien no tiene ingreso no paga
      if (i.tieneIngreso && i.ingreso > 0 && totalIngresos > 0) {
        cuotasPorPersona[i.id] = total * (i.ingreso / totalIngresos);
      } else {
        cuotasPorPersona[i.id] = 0;
      }
    }
  });

  // Calcular cuánto pagó realmente cada uno (solo compras "para todos")
  let pagadoPorPersona = {};
  integrantes.forEach(i => { pagadoPorPersona[i.id] = 0; });

  compras.forEach(c => {
    if (pagadoPorPersona.hasOwnProperty(c.pagadorId)) {
      pagadoPorPersona[c.pagadorId] += (c.precio || 0);
    }
  });

  // Diferencia: positivo = pagó de más, negativo = debe
  const diferencia = {};
  integrantes.forEach(i => {
    diferencia[i.id] = (pagadoPorPersona[i.id] || 0) - (cuotasPorPersona[i.id] || 0);
  });

  return { total, cuotasPorPersona, pagadoPorPersona, diferencia };
}

function calcularDeudas(integrantes, diferencia) {
  // Algoritmo de liquidación de deudas simplificado
  const deudores = integrantes
    .filter(i => diferencia[i.id] < -0.01)
    .map(i => ({ ...i, monto: Math.abs(diferencia[i.id]) }))
    .sort((a, b) => b.monto - a.monto);

  const acreedores = integrantes
    .filter(i => diferencia[i.id] > 0.01)
    .map(i => ({ ...i, monto: diferencia[i.id] }))
    .sort((a, b) => b.monto - a.monto);

  const transacciones = [];
  const deudoresCopia = deudores.map(d => ({ ...d }));
  const acreedoresCopia = acreedores.map(a => ({ ...a }));

  let i = 0, j = 0;
  while (i < deudoresCopia.length && j < acreedoresCopia.length) {
    const monto = Math.min(deudoresCopia[i].monto, acreedoresCopia[j].monto);
    if (monto > 0.01) {
      transacciones.push({
        de: deudoresCopia[i],
        para: acreedoresCopia[j],
        monto
      });
    }
    deudoresCopia[i].monto -= monto;
    acreedoresCopia[j].monto -= monto;
    if (deudoresCopia[i].monto < 0.01) i++;
    if (acreedoresCopia[j].monto < 0.01) j++;
  }

  return transacciones;
}

function recalcularBalance() {
  const contenedor = document.getElementById('resumen-balance');
  const contenedorDeudas = document.getElementById('deudas-balance');
  const contenedorTabla = document.getElementById('tabla-balance');
  if (!contenedor) return;

  const integrantes = getIntegrantes();
  const compras = getCompras();
  const modo = getModoReparto();

  if (integrantes.length === 0 || compras.length === 0) {
    contenedor.innerHTML = `
      <div class="estado-vacio">
        <span class="estado-vacio-icono">⚖️</span>
        <p>No hay datos para calcular el balance.<br>Agregá integrantes y compras primero.</p>
      </div>`;
    if (contenedorDeudas) contenedorDeudas.innerHTML = '';
    if (contenedorTabla) contenedorTabla.innerHTML = '';
    return;
  }

  const { total, cuotasPorPersona, pagadoPorPersona, diferencia } =
    calcularBalance(compras, integrantes, modo);

  const maxPago = Math.max(...integrantes.map(i => pagadoPorPersona[i.id] || 0), 1);

  // Render tarjetas por persona
  contenedor.innerHTML = integrantes.map(i => {
    const pagado = pagadoPorPersona[i.id] || 0;
    const deberia = cuotasPorPersona[i.id] || 0;
    const diff = diferencia[i.id] || 0;
    const pct = Math.round((pagado / maxPago) * 100);
    const color = diff >= 0 ? 'var(--color-primario)' : 'var(--color-peligro)';

    return `
      <div class="balance-persona-card">
        <div class="balance-persona-nombre">
          <span>${i.avatar || '😊'}</span>
          <span>${sanitizar(i.nombre)}</span>
          <span class="badge ${diff >= 0 ? 'badge-verde' : 'badge-naranja'}" style="margin-left:auto">
            ${diff >= 0 ? '✅ OK' : '⚠️ Debe'}
          </span>
        </div>
        <div class="balance-barra-contenedor">
          <div class="balance-barra" style="width:${pct}%;background:${color}"></div>
        </div>
        <div class="balance-detalle">
          <div class="balance-detalle-item">
            <span class="balance-detalle-valor">${formatearPeso(pagado)}</span>
            <span class="balance-detalle-label">Pagó</span>
          </div>
          <div class="balance-detalle-item">
            <span class="balance-detalle-valor">${formatearPeso(deberia)}</span>
            <span class="balance-detalle-label">Debería</span>
          </div>
          <div class="balance-detalle-item">
            <span class="balance-detalle-valor" style="color:${color}">
              ${diff >= 0 ? '+' : ''}${formatearPeso(diff)}
            </span>
            <span class="balance-detalle-label">${diff >= 0 ? 'Puso de más' : 'Debe'}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  // Render deudas / transacciones
  const transacciones = calcularDeudas(integrantes, diferencia);

  if (transacciones.length === 0) {
    contenedorDeudas.innerHTML = `
      <div class="seccion-card texto-centro" style="padding:var(--espacio-lg)">
        <span style="font-size:2rem">🎉</span>
        <p style="margin-top:8px;color:var(--texto-secundario);font-weight:700">
          ¡Todo está balanceado!
        </p>
      </div>`;
  } else {
    contenedorDeudas.innerHTML = `
      <h3 style="margin-bottom:12px;color:var(--texto-secundario);font-size:0.9rem;font-weight:700;text-transform:uppercase;letter-spacing:0.4px">
        💸 Transferencias sugeridas
      </h3>
      ${transacciones.map(t => `
        <div class="deuda-item">
          <span>${t.de.avatar || '😊'} <b>${sanitizar(t.de.nombre)}</b></span>
          <span class="deuda-flecha">→</span>
          <span>${t.para.avatar || '😊'} <b>${sanitizar(t.para.nombre)}</b></span>
          <span class="deuda-monto">${formatearPeso(t.monto)}</span>
        </div>`).join('')}`;
  }

  // Tabla resumen
  contenedorTabla.innerHTML = `
    <div class="tabla-balance-contenedor">
      <table class="tabla-balance">
        <thead>
          <tr>
            <th>Integrante</th>
            <th>Pagó</th>
            <th>Debería</th>
            <th>Diferencia</th>
          </tr>
        </thead>
        <tbody>
          ${integrantes.map(i => {
            const d = diferencia[i.id] || 0;
            return `
              <tr>
                <td>${i.avatar || '😊'} ${sanitizar(i.nombre)}</td>
                <td>${formatearPeso(pagadoPorPersona[i.id] || 0)}</td>
                <td>${formatearPeso(cuotasPorPersona[i.id] || 0)}</td>
                <td class="${d >= 0 ? 'positivo' : 'negativo'}">
                  ${d >= 0 ? '+' : ''}${formatearPeso(d)}
                </td>
              </tr>`;
          }).join('')}
          <tr style="font-weight:800;background:var(--bg-input)">
            <td>TOTAL</td>
            <td colspan="3">${formatearPeso(total)}</td>
          </tr>
        </tbody>
      </table>
    </div>`;
}

// =============================================
// LISTA DE COMPRAS PENDIENTE
// =============================================

function abrirModalItemLista(id = null) {
  const lista = getListaCompras();
  const edicion = id ? lista.find(i => i.id === id) : null;

  const html = `
    <div class="campo-form">
      <label>Producto</label>
      <input type="text" id="inp-lista-producto" placeholder="Ej: Leche" value="${sanitizar(edicion?.producto || '')}" maxlength="60" />
    </div>
    <div class="campo-form-fila">
      <div class="campo-form">
        <label>Cantidad</label>
        <input type="number" id="inp-lista-cantidad" value="${edicion?.cantidad || 1}" min="1" step="1" />
      </div>
      <div class="campo-form">
        <label>Precio est. ($)</label>
        <input type="number" id="inp-lista-precio" placeholder="0" value="${edicion?.precioEst || ''}" min="0" step="1" />
      </div>
    </div>
    <div class="campo-form">
      <label>Categoría</label>
      <select id="inp-lista-categoria">
        ${getCategorias().map(c => `<option value="${c}" ${edicion?.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}
      </select>
    </div>
    <button class="btn-guardar" onclick="guardarItemLista('${id || ''}')">
      ${edicion ? '✏️ Guardar' : '➕ Agregar a la lista'}
    </button>
    ${edicion ? `<button class="btn-cancelar" style="color:var(--color-peligro)" onclick="eliminarItemLista('${id}')">🗑️ Quitar</button>` : ''}
    <button class="btn-cancelar" onclick="cerrarModal()">Cancelar</button>
  `;

  abrirModal(edicion ? 'Editar item' : 'Agregar a la lista', html);
}

function guardarItemLista(id) {
  const producto = document.getElementById('inp-lista-producto').value.trim();
  const cantidad = parseInt(document.getElementById('inp-lista-cantidad').value) || 1;
  const precioEst = parseFloat(document.getElementById('inp-lista-precio').value) || 0;
  const categoria = document.getElementById('inp-lista-categoria').value;

  if (!producto) { mostrarToast('Ingresá el nombre del producto', 'error'); return; }

  const lista = getListaCompras();

  if (id) {
    const idx = lista.findIndex(i => i.id === id);
    if (idx !== -1) lista[idx] = { ...lista[idx], producto, cantidad, precioEst, categoria };
  } else {
    lista.push({ id: generarId(), producto, cantidad, precioEst, categoria, comprado: false });
  }

  setListaCompras(lista);
  cerrarModal();
  renderizarLista();
}

function eliminarItemLista(id) {
  setListaCompras(getListaCompras().filter(i => i.id !== id));
  cerrarModal();
  renderizarLista();
}

function toggleItemLista(id) {
  const lista = getListaCompras();
  const idx = lista.findIndex(i => i.id === id);
  if (idx !== -1) {
    lista[idx].comprado = !lista[idx].comprado;
    setListaCompras(lista);
    renderizarLista();
  }
}

function limpiarComprados() {
  setListaCompras(getListaCompras().filter(i => !i.comprado));
  renderizarLista();
  mostrarToast('Productos comprados eliminados', 'info');
}

function renderizarLista() {
  const lista = getListaCompras();
  const pendientes = lista.filter(i => !i.comprado);
  const comprados = lista.filter(i => i.comprado);

  const estimacion = pendientes.reduce((s, i) => s + (i.precioEst || 0) * (i.cantidad || 1), 0);
  const elem = document.getElementById('estimacion-lista');
  if (elem) elem.textContent = `Est: ${formatearPeso(estimacion)}`;

  const renderItem = (item) => `
    <div class="lista-item${item.comprado ? ' comprado' : ''}" id="item-lista-${item.id}">
      <div class="lista-item-checkbox" onclick="toggleItemLista('${item.id}')">
        ${item.comprado ? '✓' : ''}
      </div>
      <div class="lista-item-info">
        <div class="lista-item-nombre">${sanitizar(item.producto)}</div>
        <div class="lista-item-detalle">
          ${sanitizar(item.categoria)} · Cant: ${item.cantidad}
        </div>
      </div>
      ${item.precioEst ? `<span class="lista-item-precio">${formatearPeso(item.precioEst * item.cantidad)}</span>` : ''}
      <button class="btn-icono" onclick="abrirModalItemLista('${item.id}')">✏️</button>
    </div>`;

  const contPend = document.getElementById('lista-pendientes');
  const contComp = document.getElementById('lista-comprados');
  const contCompContainer = document.getElementById('lista-comprados-container');

  if (contPend) {
    if (pendientes.length === 0) {
      contPend.innerHTML = `
        <div class="estado-vacio">
          <span class="estado-vacio-icono">✅</span>
          <p>No hay pendientes.<br>¡La lista está vacía o todo comprado!</p>
        </div>`;
    } else {
      contPend.innerHTML = pendientes.map(renderItem).join('');
    }
  }

  if (contComp && contCompContainer) {
    contCompContainer.style.display = comprados.length > 0 ? '' : 'none';
    contComp.innerHTML = comprados.map(renderItem).join('');
  }
}

// =============================================
// DASHBOARD / GRÁFICOS
// =============================================

function actualizarDashboard() {
  document.getElementById('mes-actual-label').textContent =
    `${MESES[estado.mesActual]} ${estado.anioActual}`;

  const compras = comprasDelMes();
  const integrantes = getIntegrantes();

  // Stats
  const totalGasto = compras.reduce((s, c) => s + (c.precio || 0), 0);
  document.getElementById('stat-total').textContent = formatearPeso(totalGasto);
  document.getElementById('stat-compras').textContent = compras.length;

  // Mayor pagador
  const pagoPorPersona = {};
  integrantes.forEach(i => { pagoPorPersona[i.id] = 0; });
  compras.forEach(c => {
    if (pagoPorPersona.hasOwnProperty(c.pagadorId)) pagoPorPersona[c.pagadorId] += c.precio || 0;
  });
  const mayorId = Object.entries(pagoPorPersona).sort((a, b) => b[1] - a[1])[0]?.[0];
  const mayor = integrantes.find(i => i.id === mayorId);
  document.getElementById('stat-mayor-pagador').textContent = mayor ? mayor.nombre : '—';

  // Top categoría
  const porCategoria = {};
  compras.forEach(c => {
    porCategoria[c.categoria] = (porCategoria[c.categoria] || 0) + (c.precio || 0);
  });
  const topCat = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('stat-top-categoria').textContent = topCat ? topCat[0] : '—';

  // Gráficos
  dibujarGraficoCategorias(porCategoria);
  dibujarGraficoPersonas(pagoPorPersona, integrantes);
}

function dibujarGraficoCategorias(datos) {
  const canvas = document.getElementById('grafico-categorias');
  const leyenda = document.getElementById('leyenda-categorias');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const entradas = Object.entries(datos).filter(([, v]) => v > 0);
  const total = entradas.reduce((s, [, v]) => s + v, 0);

  // Ajustar tamaño
  canvas.width = canvas.offsetWidth * devicePixelRatio || 300;
  canvas.height = Math.min(canvas.width * 0.7, 160) * devicePixelRatio;
  canvas.style.height = canvas.height / devicePixelRatio + 'px';
  ctx.scale(devicePixelRatio, devicePixelRatio);

  const ancho = canvas.width / devicePixelRatio;
  const alto = canvas.height / devicePixelRatio;

  ctx.clearRect(0, 0, ancho, alto);

  if (entradas.length === 0 || total === 0) {
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--texto-terciario').trim() || '#aaa';
    ctx.font = '14px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Sin datos este mes', ancho / 2, alto / 2);
    if (leyenda) leyenda.innerHTML = '';
    return;
  }

  // Gráfico de barras horizontales
  const barAlto = Math.min(28, (alto - 10) / entradas.length - 6);
  const labelAncho = 90;
  const barArea = ancho - labelAncho - 60;

  ctx.font = `${Math.min(12, barAlto * 0.5)}px system-ui`;

  entradas.forEach(([cat, val], idx) => {
    const y = idx * (barAlto + 6) + 4;
    const barLen = (val / total) * barArea;
    const color = COLORES_GRAFICO[idx % COLORES_GRAFICO.length];

    // Barra fondo
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-input').trim() || '#f0f0f0';
    roundedRect(ctx, labelAncho, y, barArea, barAlto, 4);
    ctx.fill();

    // Barra valor
    ctx.fillStyle = color;
    roundedRect(ctx, labelAncho, y, Math.max(barLen, 4), barAlto, 4);
    ctx.fill();

    // Label categoría
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--texto-secundario').trim() || '#666';
    ctx.textAlign = 'right';
    ctx.fillText(cat.substring(0, 10), labelAncho - 6, y + barAlto * 0.68);

    // Valor
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--texto-primario').trim() || '#333';
    ctx.textAlign = 'left';
    ctx.fillText(formatearPeso(val), labelAncho + barArea + 4, y + barAlto * 0.68);
  });

  if (leyenda) leyenda.innerHTML = '';
}

function dibujarGraficoPersonas(pagoPorPersona, integrantes) {
  const canvas = document.getElementById('grafico-personas');
  const leyenda = document.getElementById('leyenda-personas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth * devicePixelRatio || 300;
  canvas.height = 140 * devicePixelRatio;
  canvas.style.height = '140px';
  ctx.scale(devicePixelRatio, devicePixelRatio);

  const ancho = canvas.width / devicePixelRatio;
  const alto = 140;

  ctx.clearRect(0, 0, ancho, alto);

  const entradas = integrantes.map(i => ({
    nombre: i.nombre,
    avatar: i.avatar || '😊',
    valor: pagoPorPersona[i.id] || 0
  })).filter(e => e.valor > 0);

  const total = entradas.reduce((s, e) => s + e.valor, 0);

  if (entradas.length === 0 || total === 0) {
    ctx.fillStyle = '#aaa';
    ctx.font = '14px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Sin datos', ancho / 2, alto / 2);
    if (leyenda) leyenda.innerHTML = '';
    return;
  }

  // Gráfico de dona
  const cx = Math.min(ancho / 2, 80);
  const cy = alto / 2;
  const radio = Math.min(cx - 10, cy - 10);
  const radioInt = radio * 0.55;
  let angulo = -Math.PI / 2;

  entradas.forEach((e, idx) => {
    const slice = (e.valor / total) * 2 * Math.PI;
    const color = COLORES_GRAFICO[idx % COLORES_GRAFICO.length];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radio, angulo, angulo + slice);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    angulo += slice;
  });

  // Hueco interior
  ctx.beginPath();
  ctx.arc(cx, cy, radioInt, 0, 2 * Math.PI);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-card').trim() || '#fff';
  ctx.fill();

  // Total en centro
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--texto-primario').trim() || '#333';
  ctx.font = 'bold 11px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(formatearPeso(total), cx, cy + 4);

  // Leyenda lateral
  if (leyenda) {
    leyenda.innerHTML = entradas.map((e, idx) => `
      <div class="leyenda-item">
        <span class="leyenda-color" style="background:${COLORES_GRAFICO[idx % COLORES_GRAFICO.length]}"></span>
        <span>${sanitizar(e.nombre)}: <b>${formatearPeso(e.valor)}</b></span>
      </div>`).join('');
  }
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// =============================================
// CONFIGURACIÓN
// =============================================

function renderizarConfig() {
  renderizarIntegrantesConfig();
  renderizarCategoriasConfig();
  renderizarSupermercadosConfig();
}

function renderizarIntegrantesConfig() {
  const contenedor = document.getElementById('lista-integrantes-config');
  if (!contenedor) return;

  const integrantes = calcularPorcentajes(getIntegrantes());

  if (integrantes.length === 0) {
    contenedor.innerHTML = '<p style="color:var(--texto-terciario);text-align:center;padding:16px">No hay integrantes.</p>';
    return;
  }

  contenedor.innerHTML = integrantes.map(i => `
    <div class="lista-integrante-item">
      <span class="integrante-avatar">${i.avatar || '😊'}</span>
      <div class="integrante-info">
        <div class="integrante-nombre">${sanitizar(i.nombre)}</div>
        <div class="integrante-ingreso">
          ${i.tieneIngreso ? formatearPeso(i.ingreso) + '/mes' : 'Sin ingreso'}
        </div>
      </div>
      ${i.tieneIngreso ? `<span class="integrante-porcentaje">${i.porcentaje.toFixed(1)}%</span>` : ''}
      <button class="btn-icono" onclick="abrirModalIntegrante('${i.id}')">✏️</button>
    </div>`).join('');
}

function renderizarCategoriasConfig() {
  const contenedor = document.getElementById('lista-categorias-config');
  if (!contenedor) return;
  const categorias = getCategorias();
  contenedor.innerHTML = categorias.map(c => `
    <span class="chip">
      ${sanitizar(c)}
      <button class="chip-eliminar" onclick="eliminarCategoria('${c}')" title="Eliminar">✕</button>
    </span>`).join('');
}

function renderizarSupermercadosConfig() {
  const contenedor = document.getElementById('lista-supermercados-config');
  if (!contenedor) return;
  const supermercados = getSupermercados();
  contenedor.innerHTML = supermercados.map(s => `
    <span class="chip">
      🏪 ${sanitizar(s)}
      <button class="chip-eliminar" onclick="eliminarSupermercado('${s}')" title="Eliminar">✕</button>
    </span>`).join('');
}

function abrirModalCategoria() {
  abrirModal('Nueva categoría', `
    <div class="campo-form">
      <label>Nombre</label>
      <input type="text" id="inp-nueva-cat" placeholder="Ej: Snacks" maxlength="30" />
    </div>
    <button class="btn-guardar" onclick="guardarCategoria()">➕ Agregar</button>
    <button class="btn-cancelar" onclick="cerrarModal()">Cancelar</button>
  `);
}

function guardarCategoria() {
  const nombre = document.getElementById('inp-nueva-cat').value.trim();
  if (!nombre) { mostrarToast('Ingresá un nombre', 'error'); return; }
  const cats = getCategorias();
  if (cats.includes(nombre)) { mostrarToast('Ya existe esa categoría', 'error'); return; }
  setCategorias([...cats, nombre]);
  cerrarModal();
  renderizarCategoriasConfig();
  mostrarToast('Categoría agregada', 'exito');
}

function eliminarCategoria(nombre) {
  if (!confirm(`¿Eliminar la categoría "${nombre}"?`)) return;
  setCategorias(getCategorias().filter(c => c !== nombre));
  renderizarCategoriasConfig();
  mostrarToast('Categoría eliminada', 'info');
}

function abrirModalSupermercado() {
  abrirModal('Nuevo supermercado', `
    <div class="campo-form">
      <label>Nombre</label>
      <input type="text" id="inp-nuevo-super" placeholder="Ej: Mi Mercado" maxlength="30" />
    </div>
    <button class="btn-guardar" onclick="guardarSupermercado()">➕ Agregar</button>
    <button class="btn-cancelar" onclick="cerrarModal()">Cancelar</button>
  `);
}

function guardarSupermercado() {
  const nombre = document.getElementById('inp-nuevo-super').value.trim();
  if (!nombre) { mostrarToast('Ingresá un nombre', 'error'); return; }
  const supers = getSupermercados();
  if (supers.includes(nombre)) { mostrarToast('Ya existe ese supermercado', 'error'); return; }
  setSupermercados([...supers, nombre]);
  cerrarModal();
  renderizarSupermercadosConfig();
  mostrarToast('Supermercado agregado', 'exito');
}

function eliminarSupermercado(nombre) {
  if (!confirm(`¿Eliminar "${nombre}"?`)) return;
  setSupermercados(getSupermercados().filter(s => s !== nombre));
  renderizarSupermercadosConfig();
  mostrarToast('Supermercado eliminado', 'info');
}

// =============================================
// MODO OSCURO
// =============================================

function toggleModoOscuro() {
  const activo = document.getElementById('toggle-modo-oscuro').checked;
  document.body.classList.toggle('modo-oscuro', activo);
  const config = getConfig();
  setConfig({ ...config, modoOscuro: activo });
}

function aplicarConfiguracion() {
  const config = getConfig();
  if (config.modoOscuro) {
    document.body.classList.add('modo-oscuro');
    const toggle = document.getElementById('toggle-modo-oscuro');
    if (toggle) toggle.checked = true;
  }
}

// =============================================
// EXPORTAR / IMPORTAR DATOS
// =============================================

function exportarCSV() {
  const compras = getCompras();
  const integrantes = getIntegrantes();
  const mapaIntegrantes = Object.fromEntries(integrantes.map(i => [i.id, i.nombre]));

  const headers = ['Fecha','Supermercado','Producto','Categoría','Cantidad','Precio','Pagador','Para quién'];
  const filas = compras.map(c => [
    c.fecha || '',
    c.supermercado || '',
    c.producto || '',
    c.categoria || '',
    c.cantidad || 1,
    c.precio || 0,
    mapaIntegrantes[c.pagadorId] || c.pagadorId || '',
    c.paraQuienId === 'todos' ? 'Todos' : (mapaIntegrantes[c.paraQuienId] || c.paraQuienId || '')
  ]);

  const csv = [headers, ...filas]
    .map(fila => fila.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  descargarArchivo(`familycart_${MESES[estado.mesActual]}_${estado.anioActual}.csv`, csv, 'text/csv;charset=utf-8;');
  mostrarToast('CSV exportado ✓', 'exito');
}

function exportarDatos() {
  const datos = {
    version: '1.0',
    exportado: new Date().toISOString(),
    integrantes: getIntegrantes(),
    compras: getCompras(),
    tickets: getTickets(),
    lista: getListaCompras(),
    categorias: getCategorias(),
    supermercados: getSupermercados()
  };
  const json = JSON.stringify(datos, null, 2);
  descargarArchivo('familycart_backup.json', json, 'application/json');
  mostrarToast('Datos exportados ✓', 'exito');
}

function importarDatos() {
  document.getElementById('input-importar').click();
}

function procesarImportacion(event) {
  const archivo = event.target.files[0];
  if (!archivo) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const datos = JSON.parse(e.target.result);
      if (!datos.integrantes || !datos.compras) {
        mostrarToast('Archivo inválido', 'error');
        return;
      }
      if (!confirm('¿Importar datos? Esto reemplazará los datos actuales.')) return;

      if (datos.integrantes) setIntegrantes(datos.integrantes);
      if (datos.compras) setCompras(datos.compras);
      if (datos.tickets) setTickets(datos.tickets);
      if (datos.lista) setListaCompras(datos.lista);
      if (datos.categorias) setCategorias(datos.categorias);
      if (datos.supermercados) setSupermercados(datos.supermercados);

      mostrarToast('Datos importados ✓ Recargando...', 'exito');
      setTimeout(() => location.reload(), 1500);
    } catch (err) {
      mostrarToast('Error al leer el archivo', 'error');
    }
  };
  reader.readAsText(archivo);
  event.target.value = '';
}

function descargarArchivo(nombre, contenido, tipo) {
  const blob = new Blob([contenido], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// =============================================
// RESET DE MES
// =============================================

function confirmarResetMes() {
  abrirModal('⚠️ Resetear mes', `
    <p style="margin-bottom:16px;line-height:1.6">
      Esta acción <strong>eliminará todas las compras</strong> del mes actual y limpiará la lista de compras pendiente.
      <br><br>
      Los integrantes, categorías y tickets <strong>no se eliminarán</strong>.
    </p>
    <button class="btn-guardar" style="background:var(--color-peligro)" onclick="ejecutarResetMes()">
      🗑️ Sí, resetear el mes
    </button>
    <button class="btn-cancelar" onclick="cerrarModal()">Cancelar</button>
  `);
}

function ejecutarResetMes() {
  const comprasRestantes = getCompras().filter(c => {
    if (!c.fecha) return false;
    const [anio, mes] = c.fecha.split('-').map(Number);
    return !(anio === estado.anioActual && mes === estado.mesActual + 1);
  });
  setCompras(comprasRestantes);
  setListaCompras([]);
  cerrarModal();
  mostrarToast('Mes reseteado ✓', 'info');
  actualizarDashboard();
}

// =============================================
// INICIALIZACIÓN
// =============================================

function init() {
  // Aplicar modo oscuro guardado antes de mostrar nada
  const config = getConfig();
  if (config.modoOscuro) document.body.classList.add('modo-oscuro');

  // Si no hay categorías, inicializar defaults
  if (!localStorage.getItem('fc_categorias')) setCategorias(CATEGORIAS_DEFAULT);
  if (!localStorage.getItem('fc_supermercados')) setSupermercados(SUPERMERCADOS_DEFAULT);

  // Mostrar pantalla de bienvenida
  inicializarSplash();

  // Escuchar tecla Escape para cerrar modales
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      cerrarModal();
      cerrarModalImagen();
    }
  });

  // Actualizar gráficos si se redimensiona
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (document.getElementById('tab-inicio')?.classList.contains('activo')) {
        actualizarDashboard();
      }
    }, 200);
  });
}

// Arrancar al cargar el DOM
document.addEventListener('DOMContentLoaded', init);
