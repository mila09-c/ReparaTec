import { obtenerUsuario, cerrarSesion } from './sesion.js'
import { puedeEntrar } from './permisos.js'

function obtenerPaginaActual() {
  return location.pathname.split('/').pop().replace('.html', '')
}

const usuario = obtenerUsuario()
const paginaActual = obtenerPaginaActual()
const paginasPublicas = ['login', 'registro', 'index', '']

if (!paginasPublicas.includes(paginaActual)) {
  if (!usuario) {
    location.replace('login.html')
    throw new Error('Sin sesión')
  }

  const rolUsuario = usuario.role ?? usuario.rol
  if (!puedeEntrar(paginaActual, rolUsuario)) {
    location.replace('home.html')
    throw new Error('Sin permiso para esta página')
  }
}

export function formatearFecha(fecha) {
  if (!fecha) return 'N/D'
  const base = String(fecha).includes('T') ? String(fecha) : `${fecha}T00:00`
  const d = new Date(base)
  if (Number.isNaN(d.getTime())) return String(fecha)
  return d.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function iniciales(nombre) {
  return String(nombre || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0])
    .join('')
    .toUpperCase() || 'U'
}

export function crearEtiqueta(texto) {
  const etiqueta = document.createElement('span')
  const clase = String(texto).toLowerCase().replace('en ', '').replace(/\s+/g, '-')
  etiqueta.className = `etiqueta etiqueta-${clase}`
  etiqueta.textContent = texto
  return etiqueta
}

export function claseEstado(estado = '') {
  const limpio = String(estado)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

  if (['cancelada', 'cancelado', 'rechazada', 'rechazado', 'critico', 'deficiente', 'inactivo'].includes(limpio)) {
    return 'estado-pill estado-cancelada'
  }
  if (['pendiente', 'en proceso', 'proceso', 'regular', 'programada'].includes(limpio)) {
    return 'estado-pill estado-pendiente'
  }
  if (['en revision', 'revision', 'asignado', 'asignada'].includes(limpio)) {
    return 'estado-pill estado-info'
  }
  return 'estado-pill'
}

const MENU_CONFIG = [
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

const TIPOS_DROPDOWN = [
  ['.nav-dropdown', '.nav-dropdown-toggle'],
  ['.card-dropdown', '.card-dropdown-btn'],
]

function cerrarDesplegables(selectorItem, selectorBoton, excepto = null) {
  for (const item of document.querySelectorAll(`${selectorItem}.open`)) {
    if (item === excepto) continue
    item.classList.remove('open')
    item.querySelector(selectorBoton)?.setAttribute('aria-expanded', 'false')
  }
}

function cerrarTodosLosDesplegables() {
  for (const [selectorItem, selectorBoton] of TIPOS_DROPDOWN) {
    cerrarDesplegables(selectorItem, selectorBoton)
  }
}

function alternarDesplegable(contenedor, selectorItem, selectorBoton) {
  if (!contenedor) return
  const abrir = !contenedor.classList.contains('open')
  cerrarDesplegables(selectorItem, selectorBoton, abrir ? contenedor : null)
  contenedor.classList.toggle('open', abrir)
  contenedor.querySelector(selectorBoton)?.setAttribute('aria-expanded', String(abrir))
}

function crearEnlace(texto, pagina, claseBase, paginaActiva) {
  const a = document.createElement('a')
  a.href = `/${pagina}.html`
  a.className = `${claseBase}${paginaActiva === pagina ? ' activo' : ''}`
  a.dataset.pagina = pagina
  a.textContent = texto
  return a
}

let eventosMenuInicializados = false

function inicializarEventosGlobalesMenu() {
  if (eventosMenuInicializados) return

  document.addEventListener('click', (e) => {
    const cardBtn = e.target.closest('.card-dropdown-btn')
    if (cardBtn) {
      e.preventDefault()
      e.stopPropagation()
      alternarDesplegable(cardBtn.closest('.card-dropdown'), '.card-dropdown', '.card-dropdown-btn')
      return
    }

    for (const [selectorItem, selectorBoton] of TIPOS_DROPDOWN) {
      if (!e.target.closest(selectorItem)) {
        cerrarDesplegables(selectorItem, selectorBoton)
      }
    }
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarTodosLosDesplegables()
  })

  eventosMenuInicializados = true
}

function crearGrupoDropdown(grupo, rolActual, paginaActiva) {
  const permitidos = grupo.items.filter(([, pagina]) => puedeEntrar(pagina, rolActual))
  if (!permitidos.length) return null

  const li = document.createElement('li')
  li.className = 'nav-item nav-dropdown'

  const tieneActiva = permitidos.some(([, pagina]) => pagina === paginaActiva)
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = `nav-link nav-dropdown-toggle${tieneActiva ? ' activo' : ''}`
  btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-controls', grupo.id)
  btn.innerHTML = `<span>${grupo.texto}</span><span class="nav-caret" aria-hidden="true">▾</span>`

  const submenu = document.createElement('ul')
  submenu.className = 'nav-submenu'
  submenu.id = grupo.id

  for (const [texto, pagina] of permitidos) {
    const subLi = document.createElement('li')
    subLi.appendChild(crearEnlace(texto, pagina, 'nav-submenu-link', paginaActiva))
    submenu.appendChild(subLi)
  }

  btn.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    alternarDesplegable(li, '.nav-dropdown', '.nav-dropdown-toggle')
  })

  li.append(btn, submenu)
  return li
}

function construirMenuDesplegable(rolActual) {
  const navList = document.getElementById('header-nav-links')
  if (!navList) return

  navList.innerHTML = ''
  const paginaActiva = obtenerPaginaActual() || 'home'

  for (const grupo of MENU_CONFIG) {
    if (grupo.tipo === 'link') {
      if (!puedeEntrar(grupo.pagina, rolActual)) continue
      const li = document.createElement('li')
      li.className = 'nav-item'
      li.appendChild(crearEnlace(grupo.texto, grupo.pagina, 'nav-link', paginaActiva))
      navList.appendChild(li)
      continue
    }

    const grupoLi = crearGrupoDropdown(grupo, rolActual, paginaActiva)
    if (grupoLi) navList.appendChild(grupoLi)
  }

  inicializarEventosGlobalesMenu()
}

async function inyectarParcial(idContenedor, ruta) {
  const contenedor = document.getElementById(idContenedor)
  if (!contenedor) return
  try {
    const res = await fetch(ruta)
    if (res.ok) contenedor.innerHTML = await res.text()
  } catch {
    // No rompe el flujo si el parcial ya existe o falla la red
  }
}

export async function cargarParciales({ mostrarNav = true } = {}) {
  await Promise.all([
    inyectarParcial('header-container', './partials/header.html'),
    inyectarParcial('footer-container', './partials/footer.html'),
  ])

  if (!mostrarNav) {
    document.querySelector('.menu')?.setAttribute('hidden', '')
  }

  const sesionActual = obtenerUsuario()
  if (sesionActual) {
    const nombreMostrar =
      sesionActual.name ??
      [sesionActual.nombre_usuario ?? sesionActual.Nombre_Usuario, sesionActual.apellido ?? sesionActual.Apellido]
        .filter(Boolean)
        .join(' ') ??
      sesionActual.correo ??
      sesionActual.email ??
      'Usuario'

    const elNombre = document.querySelector('#nombre-usuario')
    const elAvatar = document.querySelector('#avatar-usuario')
    const btnCerrar = document.querySelector('#cerrar-sesion')

    if (elNombre) elNombre.textContent = nombreMostrar
    if (elAvatar) elAvatar.textContent = iniciales(nombreMostrar)
    btnCerrar?.addEventListener('click', (e) => {
      e.preventDefault()
      cerrarSesion()
    })

    construirMenuDesplegable(sesionActual.role ?? sesionActual.rol)
  } else {
    inicializarEventosGlobalesMenu()
  }

  const seccion = document.body.dataset.seccion
  if (seccion) {
    document.querySelector(`.menu a[data-seccion="${seccion}"]`)?.classList.add('activo')
  }
}