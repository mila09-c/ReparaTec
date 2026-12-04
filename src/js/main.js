import { obtenerUsuario, cerrarSesion } from './sesion.js'
import { puedeEntrar } from './permisos.js'

const PAGINAS_PUBLICAS = ['login', 'registro', 'index', '']
const paginaActual = location.pathname.split('/').pop().replace('.html', '')
const usuario = obtenerUsuario()

if (!PAGINAS_PUBLICAS.includes(paginaActual)) {
  if (!usuario) {
    location.replace('login.html')
    throw new Error('Sin sesión')
  }
  if (!puedeEntrar(paginaActual, usuario.role ?? usuario.rol)) {
    location.replace('home.html')
    throw new Error('Sin permiso para esta página')
  }
}

function normalizar(valor, sinAcentos = true) {
  if (!valor) return ''
  const texto = String(valor).trim().toLowerCase()
  return sinAcentos ? texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : texto
}

export function formatearFecha(fecha) {
  if (!fecha) return 'N/D'
  const base = String(fecha).includes('T') ? String(fecha) : `${fecha}T00:00`
  const d = new Date(base)
  return Number.isNaN(d.getTime())
    ? String(fecha)
    : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function iniciales(nombre) {
  return (
    String(nombre || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'U'
  )
}

export function crearEtiqueta(texto) {
  const etiqueta = document.createElement('span')
  etiqueta.className = `etiqueta etiqueta-${normalizar(texto, false).replace(/^en\s+/, '').replace(/\s+/g, '-')}`
  etiqueta.textContent = texto
  return etiqueta
}

const ESTADOS = [
  ['estado-pill estado-cancelada', ['cancelada', 'cancelado', 'rechazada', 'rechazado', 'critico', 'deficiente', 'inactivo']],
  ['estado-pill estado-pendiente', ['pendiente', 'en proceso', 'proceso', 'regular', 'programada']],
  ['estado-pill estado-info', ['en revision', 'revision', 'asignado', 'asignada']],
]

export function claseEstado(estado = '') {
  const limpio = normalizar(estado)
  return ESTADOS.find(([, lista]) => lista.includes(limpio))?.[0] ?? 'estado-pill'
}

const MENU = [
  { id: null, texto: 'Inicio', items: [['Inicio', 'home']] },
  {
    id: 'menu-equipos',
    texto: 'Equipos',
    items: [
      ['Inventario de Equipos', 'equipos'],
      ['Historial de Equipos', 'historial-equipos'],
      ['Registrar Equipo', 'formulario-equipo'],
    ],
  },
  {
    id: 'menu-taller',
    texto: 'Taller',
    items: [
      ['Reparaciones', 'reparaciones'],
      ['Diagnósticos', 'diagnosticos'],
      ['Componentes / Refacciones', 'componentes'],
    ],
  },
  {
    id: 'menu-operacion',
    texto: 'Operación',
    items: [
      ['Solicitudes', 'solicitudes'],
      ['Donaciones', 'donaciones'],
      ['Asignaciones', 'asignaciones'],
      ['Beneficiarios', 'beneficiarios'],
      ['Evaluaciones', 'evaluaciones'],
    ],
  },
  {
    id: 'menu-admin',
    texto: 'Administración',
    items: [
      ['Usuarios', 'usuarios-lista'],
      ['Nuevo Usuario', 'usuario-form'],
    ],
  },
]

const MENUS_CONFIG = [
  { contenedor: '.nav-dropdown', toggle: '.nav-dropdown-toggle' },
  { contenedor: '.card-dropdown', toggle: '.card-dropdown-btn' },
]

function setMenuOpen(el, btnSelector, open) {
  el.classList.toggle('open', open)
  el.querySelector(btnSelector)?.setAttribute('aria-expanded', String(open))
}

function cerrarMenus(excepto = null) {
  for (const { contenedor, toggle } of MENUS_CONFIG) {
    for (const el of document.querySelectorAll(`${contenedor}.open`)) {
      if (el !== excepto) setMenuOpen(el, toggle, false)
    }
  }
}

function alternarContenedor(contenedor, btnSelector, event = null) {
  if (event) {
    event.preventDefault()
    event.stopPropagation()
  }
  const abrir = !contenedor.classList.contains('open')
  cerrarMenus(abrir ? contenedor : null)
  setMenuOpen(contenedor, btnSelector, abrir)
}

function crearElemento(tag, attrs = {}, hijos = []) {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') el.textContent = v
    else if (k === 'html') el.innerHTML = v
    else el.setAttribute(k, v)
  }
  el.append(...hijos)
  return el
}

function crearEnlace(texto, pagina, clase, activa) {
  return crearElemento('a', {
    href: `/${pagina}.html`,
    class: `${clase}${activa === pagina ? ' activo' : ''}`,
    'data-pagina': pagina,
    text: texto,
  })
}

function crearItemMenu(grupo, permitidos, activa) {
  if (!grupo.id) {
    const [[texto, pagina]] = grupo.items
    return crearElemento('li', { class: 'nav-item' }, [crearEnlace(texto, pagina, 'nav-link', activa)])
  }

  const esActivo = permitidos.some(([, p]) => p === activa)
  const li = crearElemento('li', { class: 'nav-item nav-dropdown' })
  const btn = crearElemento('button', {
    type: 'button',
    class: `nav-link nav-dropdown-toggle${esActivo ? ' activo' : ''}`,
    'aria-expanded': 'false',
    'aria-controls': grupo.id,
    html: `<span>${grupo.texto}</span><span class="nav-caret" aria-hidden="true">▾</span>`,
  })
  btn.addEventListener('click', (e) => alternarContenedor(li, '.nav-dropdown-toggle', e))

  const subItems = permitidos.map(([texto, pagina]) =>
    crearElemento('li', {}, [crearEnlace(texto, pagina, 'nav-submenu-link', activa)])
  )
  const submenu = crearElemento('ul', { class: 'nav-submenu', id: grupo.id }, subItems)

  li.append(btn, submenu)
  return li
}

let eventosListos = false

function enlazarEventos() {
  if (eventosListos) return
  document.addEventListener('click', (e) => {
    for (const { contenedor, toggle } of MENUS_CONFIG) {
      const item = e.target.closest(toggle)?.closest(contenedor)
      if (item) return alternarContenedor(item, toggle, e)
    }
    if (!MENUS_CONFIG.some(({ contenedor }) => e.target.closest(contenedor))) cerrarMenus()
  })
  document.addEventListener('keydown', (e) => e.key === 'Escape' && cerrarMenus())
  eventosListos = true
}

function renderizarMenu(rolActual) {
  const navList = document.getElementById('header-nav-links')
  if (!navList) return
  navList.innerHTML = ''
  const activa = paginaActual || 'home'

  for (const grupo of MENU) {
    const permitidos = grupo.items.filter(([, pagina]) => puedeEntrar(pagina, rolActual))
    if (permitidos.length) navList.appendChild(crearItemMenu(grupo, permitidos, activa))
  }
  enlazarEventos()
}

async function cargarParcial(id, ruta) {
  const cont = document.getElementById(id)
  if (!cont) return
  try {
    const res = await fetch(ruta)
    if (res.ok) cont.innerHTML = await res.text()
  } catch {
    // Parcial opcional
  }
}

function campo(obj, ...claves) {
  for (const c of claves) {
    if (obj?.[c]) return obj[c]
  }
  return ''
}

function hidratarSesion(sesion) {
  const completo = [campo(sesion, 'nombre_usuario', 'Nombre_Usuario'), campo(sesion, 'apellido', 'Apellido')]
    .filter(Boolean)
    .join(' ')
  const nombre = campo(sesion, 'name') || completo || campo(sesion, 'correo', 'email') || 'Usuario'

  const elNombre = document.querySelector('#nombre-usuario')
  const elAvatar = document.querySelector('#avatar-usuario')
  if (elNombre) elNombre.textContent = nombre
  if (elAvatar) elAvatar.textContent = iniciales(nombre)

  document.querySelector('#cerrar-sesion')?.addEventListener('click', (e) => {
    e.preventDefault()
    cerrarSesion()
  })

  renderizarMenu(campo(sesion, 'role', 'rol'))
}

export async function cargarParciales({ mostrarNav = true } = {}) {
  await Promise.all([
    cargarParcial('header-container', './partials/header.html'),
    cargarParcial('footer-container', './partials/footer.html'),
  ])

  if (!mostrarNav) document.querySelector('.menu')?.setAttribute('hidden', '')

  const sesion = obtenerUsuario()
  if (sesion) hidratarSesion(sesion)
  else enlazarEventos()

  const seccion = document.body.dataset.seccion
  if (seccion) document.querySelector(`.menu a[data-seccion="${seccion}"]`)?.classList.add('activo')
}