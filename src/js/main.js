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

const normalizar = (val = '', sinAcentos = false) => {
  const s = String(val ?? '').toLowerCase().trim()
  return sinAcentos ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s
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
  etiqueta.className = `etiqueta etiqueta-${normalizar(texto).replace(/^en\s+/, '').replace(/\s+/g, '-')}`
  etiqueta.textContent = texto
  return etiqueta
}

const MAPA_ESTADOS = [
  ['estado-pill estado-cancelada', 'cancelada,cancelado,rechazada,rechazado,critico,deficiente,inactivo'],
  ['estado-pill estado-pendiente', 'pendiente,en proceso,proceso,regular,programada'],
  ['estado-pill estado-info', 'en revision,revision,asignado,asignada'],
].map(([clase, lista]) => [clase, lista.split(',')])

export function claseEstado(estado = '') {
  const limpio = normalizar(estado, true)
  return MAPA_ESTADOS.find(([, estados]) => estados.includes(limpio))?.[0] ?? 'estado-pill'
}

const MENU = [
  { tipo: 'link', texto: 'Inicio', pagina: 'home' },
  {
    tipo: 'dropdown',
    id: 'menu-equipos',
    texto: 'Equipos',
    items: [
      ['Inventario de Equipos', 'equipos'],
      ['Historial de Equipos', 'historial-equipos'],
      ['Registrar Equipo', 'formulario-equipo'],
    ],
  },
  {
    tipo: 'dropdown',
    id: 'menu-taller',
    texto: 'Taller',
    items: [
      ['Reparaciones', 'reparaciones'],
      ['Diagnósticos', 'diagnosticos'],
      ['Componentes / Refacciones', 'componentes'],
    ],
  },
  {
    tipo: 'dropdown',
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
    tipo: 'dropdown',
    id: 'menu-admin',
    texto: 'Administración',
    items: [
      ['Usuarios', 'usuarios-lista'],
      ['Nuevo Usuario', 'usuario-form'],
    ],
  },
]

const SELECTORES_MENU = [
  ['.nav-dropdown', '.nav-dropdown-toggle'],
  ['.card-dropdown', '.card-dropdown-btn'],
]

function setOpen(el, btnSelector, open) {
  el.classList.toggle('open', open)
  el.querySelector(btnSelector)?.setAttribute('aria-expanded', String(open))
}

function cerrarMenus(excepto = null) {
  for (const [itemSel, btnSel] of SELECTORES_MENU) {
    for (const el of document.querySelectorAll(`${itemSel}.open`)) {
      if (el !== excepto) setOpen(el, btnSel, false)
    }
  }
}

function alternarMenu(contenedor, btnSelector) {
  const abrir = !contenedor.classList.contains('open')
  cerrarMenus(abrir ? contenedor : null)
  setOpen(contenedor, btnSelector, abrir)
}

function crearElemento(tag, props = {}, hijos = []) {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k === 'dataset') Object.assign(el.dataset, v)
    else el[k] = v
  }
  el.append(...hijos)
  return el
}

function crearItemLink(texto, pagina, claseLink, activa) {
  const enlace = crearElemento(
    'a',
    {
      href: `/${pagina}.html`,
      className: `${claseLink}${activa === pagina ? ' activo' : ''}`,
      dataset: { pagina },
      textContent: texto,
    }
  )
  return crearElemento('li', {}, [enlace])
}

function crearDropdown(grupo, permitidos, activa) {
  const estaActivo = permitidos.some(([, p]) => p === activa)
  const btn = crearElemento('button', {
    type: 'button',
    className: `nav-link nav-dropdown-toggle${estaActivo ? ' activo' : ''}`,
    innerHTML: `<span>${grupo.texto}</span><span class="nav-caret" aria-hidden="true">▾</span>`,
  })
  btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-controls', grupo.id)

  const subLinks = permitidos.map(([texto, p]) => crearItemLink(texto, p, 'nav-submenu-link', activa))
  const submenu = crearElemento('ul', { className: 'nav-submenu', id: grupo.id }, subLinks)
  const li = crearElemento('li', { className: 'nav-item nav-dropdown' }, [btn, submenu])

  btn.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    alternarMenu(li, '.nav-dropdown-toggle')
  })

  return li
}

let eventosListos = false

function enlazarEventos() {
  if (eventosListos) return
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.card-dropdown')
    if (e.target.closest('.card-dropdown-btn') && card) {
      e.preventDefault()
      e.stopPropagation()
      alternarMenu(card, '.card-dropdown-btn')
      return
    }
    if (!SELECTORES_MENU.some(([sel]) => e.target.closest(sel))) cerrarMenus()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarMenus()
  })
  eventosListos = true
}

function construirItemMenu(grupo, rolActual, activa) {
  if (grupo.tipo === 'link') {
    if (!puedeEntrar(grupo.pagina, rolActual)) return null
    const item = crearItemLink(grupo.texto, grupo.pagina, 'nav-link', activa)
    item.classList.add('nav-item')
    return item
  }
  const permitidos = grupo.items.filter(([, p]) => puedeEntrar(p, rolActual))
  return permitidos.length ? crearDropdown(grupo, permitidos, activa) : null
}

function renderizarMenu(rolActual) {
  const navList = document.getElementById('header-nav-links')
  if (!navList) return
  const activa = paginaActual || 'home'
  const items = MENU.map((g) => construirItemMenu(g, rolActual, activa)).filter(Boolean)
  navList.replaceChildren(...items)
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

function resolverNombreUsuario(s) {
  const nombre = s.nombre_usuario ?? s.Nombre_Usuario
  const apellido = s.apellido ?? s.Apellido
  return s.name ?? ([nombre, apellido].filter(Boolean).join(' ') || s.correo || s.email || 'Usuario')
}

function hidratarSesion(sesion) {
  const nombre = resolverNombreUsuario(sesion)
  const elNombre = document.querySelector('#nombre-usuario')
  const elAvatar = document.querySelector('#avatar-usuario')
  if (elNombre) elNombre.textContent = nombre
  if (elAvatar) elAvatar.textContent = iniciales(nombre)

  document.querySelector('#cerrar-sesion')?.addEventListener('click', (e) => {
    e.preventDefault()
    cerrarSesion()
  })

  renderizarMenu(sesion.role ?? sesion.rol)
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