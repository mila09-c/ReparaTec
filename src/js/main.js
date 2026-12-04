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

const norm = (v, acentos = true) => {
  if (!v) return ''
  const s = String(v).trim().toLowerCase()
  return acentos ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s
}

export function formatearFecha(fecha) {
  if (!fecha) return 'N/D'
  const d = new Date(String(fecha).includes('T') ? String(fecha) : `${fecha}T00:00`)
  return Number.isNaN(d.getTime())
    ? String(fecha)
    : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const iniciales = (nombre) =>
  String(nombre || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'U'

const el = (tag, { text, html, attrs = {}, ...props } = {}, hijos = []) => {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  if (html !== undefined) node.innerHTML = html
  Object.assign(node, props)
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v))
  if (hijos.length) node.append(...hijos)
  return node
}

export const crearEtiqueta = (texto) =>
  el('span', {
    className: `etiqueta etiqueta-${norm(texto, false).replace(/^en\s+/, '').replace(/\s+/g, '-')}`,
    text: texto,
  })

const ESTADOS = [
  ['estado-pill estado-cancelada', ['cancelada', 'cancelado', 'rechazada', 'rechazado', 'critico', 'deficiente', 'inactivo']],
  ['estado-pill estado-pendiente', ['pendiente', 'en proceso', 'proceso', 'regular', 'programada']],
  ['estado-pill estado-info', ['en revision', 'revision', 'asignado', 'asignada']],
]

export const claseEstado = (estado = '') =>
  ESTADOS.find(([, list]) => list.includes(norm(estado)))?.[0] ?? 'estado-pill'

const MENU = [
  { texto: 'Inicio', items: [['Inicio', 'home']] },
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

const MENUS = [
  ['.nav-dropdown', '.nav-dropdown-toggle'],
  ['.card-dropdown', '.card-dropdown-btn'],
]

const setOpen = (item, btnSel, open) => {
  item.classList.toggle('open', open)
  item.querySelector(btnSel)?.setAttribute('aria-expanded', String(open))
}

const cerrarMenus = (excepto = null) =>
  MENUS.forEach(([itemSel, btnSel]) =>
    document.querySelectorAll(`${itemSel}.open`).forEach((item) => item !== excepto && setOpen(item, btnSel, false))
  )

const alternar = (item, btnSel, e) => {
  e?.preventDefault()
  e?.stopPropagation()
  const open = !item.classList.contains('open')
  cerrarMenus(open ? item : null)
  setOpen(item, btnSel, open)
}

let eventosListos = false
const enlazarEventos = () => {
  if (eventosListos) return
  document.addEventListener('click', (e) => {
    for (const [itemSel, btnSel] of MENUS) {
      const item = e.target.closest(btnSel)?.closest(itemSel)
      if (item) return alternar(item, btnSel, e)
    }
    if (!MENUS.some(([itemSel]) => e.target.closest(itemSel))) cerrarMenus()
  })
  document.addEventListener('keydown', (e) => e.key === 'Escape' && cerrarMenus())
  eventosListos = true
}

const linkNode = (texto, pagina, clase, activa) =>
  el('a', {
    href: `/${pagina}.html`,
    className: `${clase}${activa === pagina ? ' activo' : ''}`,
    dataset: { pagina },
    text: texto,
  })

function renderizarMenu(rolActual) {
  const navList = document.getElementById('header-nav-links')
  if (!navList) return
  navList.innerHTML = ''
  const activa = paginaActual || 'home'

  for (const grupo of MENU) {
    const permitidos = grupo.items.filter(([, p]) => puedeEntrar(p, rolActual))
    if (!permitidos.length) continue

    if (!grupo.id) {
      const [[texto, pagina]] = permitidos
      navList.append(el('li', { className: 'nav-item' }, [linkNode(texto, pagina, 'nav-link', activa)]))
      continue
    }

    const li = el('li', { className: 'nav-item nav-dropdown' })
    const btn = el('button', {
      type: 'button',
      className: `nav-link nav-dropdown-toggle${permitidos.some(([, p]) => p === activa) ? ' activo' : ''}`,
      attrs: { 'aria-expanded': 'false', 'aria-controls': grupo.id },
      html: `<span>${grupo.texto}</span><span class="nav-caret" aria-hidden="true">▾</span>`,
    })
    btn.addEventListener('click', (e) => alternar(li, '.nav-dropdown-toggle', e))

    const submenu = el(
      'ul',
      { id: grupo.id, className: 'nav-submenu' },
      permitidos.map(([texto, p]) => el('li', {}, [linkNode(texto, p, 'nav-submenu-link', activa)]))
    )
    li.append(btn, submenu)
    navList.append(li)
  }
  enlazarEventos()
}

const cargarParcial = async (id, ruta) => {
  const cont = document.getElementById(id)
  if (!cont) return
  try {
    const res = await fetch(ruta)
    if (res.ok) cont.innerHTML = await res.text()
  } catch {
    // Parcial opcional
  }
}

export async function cargarParciales({ mostrarNav = true } = {}) {
  await Promise.all([
    cargarParcial('header-container', './partials/header.html'),
    cargarParcial('footer-container', './partials/footer.html'),
  ])
  if (!mostrarNav) document.querySelector('.menu')?.setAttribute('hidden', '')

  const sesion = obtenerUsuario()
  if (sesion) {
    const nombre =
      sesion.name ??
      [sesion.nombre_usuario ?? sesion.Nombre_Usuario, sesion.apellido ?? sesion.Apellido].filter(Boolean).join(' ') ??
      sesion.correo ??
      sesion.email ??
      'Usuario'
    const elNombre = document.querySelector('#nombre-usuario')
    const elAvatar = document.querySelector('#avatar-usuario')
    if (elNombre) elNombre.textContent = nombre
    if (elAvatar) elAvatar.textContent = iniciales(nombre)
    document.querySelector('#cerrar-sesion')?.addEventListener('click', (e) => {
      e.preventDefault()
      cerrarSesion()
    })
    renderizarMenu(sesion.role ?? sesion.rol)
  } else {
    enlazarEventos()
  }

  const seccion = document.body.dataset.seccion
  if (seccion) document.querySelector(`.menu a[data-seccion="${seccion}"]`)?.classList.add('activo')
}