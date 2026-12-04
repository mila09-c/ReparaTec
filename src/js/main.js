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

function normalizar(val = '', sinAcentos = false) {
  const texto = String(val ?? '').toLowerCase().trim()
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
  etiqueta.className = `etiqueta etiqueta-${normalizar(texto).replace(/^en\s+/, '').replace(/\s+/g, '-')}`
  etiqueta.textContent = texto
  return etiqueta
}

const ESTADOS = [
  ['estado-pill estado-cancelada', ['cancelada', 'cancelado', 'rechazada', 'rechazado', 'critico', 'deficiente', 'inactivo']],
  ['estado-pill estado-pendiente', ['pendiente', 'en proceso', 'proceso', 'regular', 'programada']],
  ['estado-pill estado-info', ['en revision', 'revision', 'asignado', 'asignada']],
]

export function claseEstado(estado = '') {
  const limpio = normalizar(estado, true)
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

function manejarToggleMenu(event, contenedor, btnSelector) {
  event.preventDefault()
  event.stopPropagation()
  const abrir = !contenedor.classList.contains('open')
  cerrarMenus(abrir ? contenedor : null)
  setMenuOpen(contenedor, btnSelector, abrir)
}

function crearEnlace(texto, pagina, clase, activa) {
  const a = document.createElement('a')
  a.href = `/${pagina}.html`
  a.className = `${clase}${activa === pagina ? ' activo' : ''}`
  a.dataset.pagina = pagina
  a.textContent = texto
  return a
}

function crearEnlaceSimple(grupo, activa) {
  const [[texto, pagina]] = grupo.items
  const li = document.createElement('li')
  li.className = 'nav-item'
  li.appendChild(crearEnlace(texto, pagina, 'nav-link', activa))
  return li
}

function crearDesplegable(grupo, permitidos, activa) {
  const li = document.createElement('li')
  li.className = 'nav-item nav-dropdown'

  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = `nav-link nav-dropdown-toggle${permitidos.some(([, p]) => p === activa) ? ' activo' : ''}`
  btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-controls', grupo.id)
  btn.innerHTML = `<span>${grupo.texto}</span><span class="nav-caret" aria-hidden="true">▾</span>`
  btn.addEventListener('click', (e) => manejarToggleMenu(e, li, '.nav-dropdown-toggle'))

  const submenu = document.createElement('ul')
  submenu.className = 'nav-submenu'
  submenu.id = grupo.id

  for (const [texto, pagina] of permitidos) {
    const subLi = document.createElement('li')
    subLi.appendChild(crearEnlace(texto, pagina, 'nav-submenu-link', activa))
    submenu.appendChild(subLi)
  }

  li.append(btn, submenu)
  return li
}

let eventosListos = false

function enlazarEventos() {
  if (eventosListos) return

  document.addEventListener('click', (e) => {
    for (const { contenedor, toggle } of MENUS_CONFIG) {
      const btn = e.target.closest(toggle)
      const item = btn?.closest(contenedor)
      if (item) {
        manejarToggleMenu(e, item, toggle)
        return
      }
    }
    if (!MENUS_CONFIG.some(({ contenedor }) => e.target.closest(contenedor))) {
      cerrarMenus()
    }
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarMenus()
  })

  eventosListos = true
}

function renderizarMenu(rolActual) {
  const navList = document.getElementById('header-nav-links')
  if (!navList) return
  navList.innerHTML = ''
  const activa = paginaActual || 'home'

  for (const grupo of MENU) {
    const permitidos = grupo.items.filter(([, pagina]) => puedeEntrar(pagina, rolActual))
    if (!permitidos.length) continue
    navList.appendChild(
      grupo.id ? crearDesplegable(grupo, permitidos, activa) : crearEnlaceSimple(grupo, activa)
    )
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

function obtenerNombreUsuario(sesion) {
  if (sesion.name) return sesion.name
  const nombre = sesion.nombre_usuario ?? sesion.Nombre_Usuario
  const apellido = sesion.apellido ?? sesion.Apellido
  const completo = [nombre, apellido].filter(Boolean).join(' ')
  return completo || sesion.correo || sesion.email || 'Usuario'
}

function hidratarSesion(sesion) {
  const nombre = obtenerNombreUsuario(sesion)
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
  if (sesion) {
    hidratarSesion(sesion)
  } else {
    enlazarEventos()
  }

  const seccion = document.body.dataset.seccion
  if (seccion) {
    document.querySelector(`.menu a[data-seccion="${seccion}"]`)?.classList.add('activo')
  }
}