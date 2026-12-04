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

function normalizarTexto(valor = '', { quitarAcentos = false } = {}) {
  const base = String(valor ?? '').toLowerCase().trim()
  if (!quitarAcentos) return base
  return base.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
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
  const slug = normalizarTexto(texto).replace(/^en\s+/, '').replace(/\s+/g, '-')
  etiqueta.className = `etiqueta etiqueta-${slug}`
  etiqueta.textContent = texto
  return etiqueta
}

const ESTADOS_CLASE = [
  {
    clase: 'estado-pill estado-cancelada',
    valores: ['cancelada', 'cancelado', 'rechazada', 'rechazado', 'critico', 'deficiente', 'inactivo'],
  },
  {
    clase: 'estado-pill estado-pendiente',
    valores: ['pendiente', 'en proceso', 'proceso', 'regular', 'programada'],
  },
  {
    clase: 'estado-pill estado-info',
    valores: ['en revision', 'revision', 'asignado', 'asignada'],
  },
]

export function claseEstado(estado = '') {
  const limpio = normalizarTexto(estado, { quitarAcentos: true })
  const coincidencia = ESTADOS_CLASE.find((grupo) => grupo.valores.includes(limpio))
  return coincidencia ? coincidencia.clase : 'estado-pill'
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

const TIPOS_MENU = [
  ['.nav-dropdown', '.nav-dropdown-toggle'],
  ['.card-dropdown', '.card-dropdown-btn'],
]

function setOpen(el, btnSelector, open) {
  el.classList.toggle('open', open)
  el.querySelector(btnSelector)?.setAttribute('aria-expanded', String(open))
}

function cerrarMenus(excepto = null) {
  for (const [itemSel, btnSel] of TIPOS_MENU) {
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

function crearItemLink(texto, pagina, claseLink, activa) {
  const li = document.createElement('li')
  const a = document.createElement('a')
  a.href = `/${pagina}.html`
  a.className = `${claseLink}${activa === pagina ? ' activo' : ''}`
  a.dataset.pagina = pagina
  a.textContent = texto
  li.appendChild(a)
  return li
}

function crearDropdown(grupo, permitidos, activa) {
  const li = document.createElement('li')
  li.className = 'nav-item nav-dropdown'

  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = `nav-link nav-dropdown-toggle${permitidos.some(([, p]) => p === activa) ? ' activo' : ''}`
  btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-controls', grupo.id)
  btn.innerHTML = `<span>${grupo.texto}</span><span class="nav-caret" aria-hidden="true">▾</span>`

  const submenu = document.createElement('ul')
  submenu.className = 'nav-submenu'
  submenu.id = grupo.id
  for (const [texto, pagina] of permitidos) {
    submenu.appendChild(crearItemLink(texto, pagina, 'nav-submenu-link', activa))
  }

  btn.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    alternarMenu(li, '.nav-dropdown-toggle')
  })

  li.append(btn, submenu)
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
    const dentroDeMenu = TIPOS_MENU.some(([sel]) => e.target.closest(sel))
    if (!dentroDeMenu) cerrarMenus()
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
    if (grupo.tipo === 'link') {
      if (!puedeEntrar(grupo.pagina, rolActual)) continue
      const item = crearItemLink(grupo.texto, grupo.pagina, 'nav-link', activa)
      item.classList.add('nav-item')
      navList.appendChild(item)
      continue
    }

    const permitidos = grupo.items.filter(([, pagina]) => puedeEntrar(pagina, rolActual))
    if (!permitidos.length) continue
    navList.appendChild(crearDropdown(grupo, permitidos, activa))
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

function hidratarSesion(sesion) {
  const nombre =
    sesion.name ??
    ([sesion.nombre_usuario ?? sesion.Nombre_Usuario, sesion.apellido ?? sesion.Apellido]
      .filter(Boolean)
      .join(' ') ||
      sesion.correo ||
      sesion.email ||
      'Usuario')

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