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

const ESTRUCTURA_MENU = [
  {
    tipo: 'link',
    texto: 'Inicio',
    pagina: 'home',
    href: '/home.html',
  },
  {
    tipo: 'dropdown',
    id: 'menu-equipos',
    texto: 'Equipos',
    items: [
      { texto: 'Inventario de Equipos', pagina: 'equipos', href: '/equipos.html' },
      { texto: 'Historial de Equipos', pagina: 'historial-equipos', href: '/historial-equipos.html' },
      { texto: 'Registrar Equipo', pagina: 'formulario-equipo', href: '/formulario-equipo.html' },
    ],
  },
  {
    tipo: 'dropdown',
    id: 'menu-taller',
    texto: 'Taller',
    items: [
      { texto: 'Reparaciones', pagina: 'reparaciones', href: '/reparaciones.html' },
      { texto: 'Diagnósticos', pagina: 'diagnosticos', href: '/diagnosticos.html' },
      { texto: 'Componentes / Refacciones', pagina: 'componentes', href: '/componentes.html' },
    ],
  },
  {
    tipo: 'dropdown',
    id: 'menu-operacion',
    texto: 'Operación',
    items: [
      { texto: 'Solicitudes', pagina: 'solicitudes', href: '/solicitudes.html' },
      { texto: 'Donaciones', pagina: 'donaciones', href: '/donaciones.html' },
      { texto: 'Asignaciones', pagina: 'asignaciones', href: '/asignaciones.html' },
      { texto: 'Beneficiarios', pagina: 'beneficiarios', href: '/beneficiarios.html' },
      { texto: 'Evaluaciones', pagina: 'evaluaciones', href: '/evaluaciones.html' },
    ],
  },
  {
    tipo: 'dropdown',
    id: 'menu-admin',
    texto: 'Administración',
    items: [
      { texto: 'Usuarios', pagina: 'usuarios-lista', href: '/usuarios-lista.html' },
      { texto: 'Nuevo Usuario', pagina: 'usuario-form', href: '/usuario-form.html' },
    ],
  },
]

function cerrarDesplegables(selectorItem, selectorBoton, excepto = null) {
  document.querySelectorAll(`${selectorItem}.open`).forEach((item) => {
    if (item !== excepto) {
      item.classList.remove('open')
      item.querySelector(selectorBoton)?.setAttribute('aria-expanded', 'false')
    }
  })
}

function alternarDesplegable(contenedor, selectorItem, selectorBoton) {
  if (!contenedor) return
  const estaAbierto = contenedor.classList.contains('open')
  cerrarDesplegables(selectorItem, selectorBoton, estaAbierto ? null : contenedor)
  contenedor.classList.toggle('open', !estaAbierto)
  contenedor.querySelector(selectorBoton)?.setAttribute('aria-expanded', String(!estaAbierto))
}

function crearEnlaceMenu({ texto, pagina, href }, claseBase, paginaActiva) {
  const a = document.createElement('a')
  a.href = href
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

    if (!e.target.closest('.nav-dropdown')) {
      cerrarDesplegables('.nav-dropdown', '.nav-dropdown-toggle')
    }
    if (!e.target.closest('.card-dropdown')) {
      cerrarDesplegables('.card-dropdown', '.card-dropdown-btn')
    }
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      cerrarDesplegables('.nav-dropdown', '.nav-dropdown-toggle')
      cerrarDesplegables('.card-dropdown', '.card-dropdown-btn')
    }
  })

  eventosMenuInicializados = true
}

function crearGrupoDropdown(grupo, rolActual, paginaActiva) {
  const permitidos = grupo.items.filter((sub) => puedeEntrar(sub.pagina, rolActual))
  if (!permitidos.length) return null

  const li = document.createElement('li')
  li.className = 'nav-item nav-dropdown'

  const tieneActiva = permitidos.some((sub) => sub.pagina === paginaActiva)
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = `nav-link nav-dropdown-toggle${tieneActiva ? ' activo' : ''}`
  btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-controls', grupo.id)
  btn.innerHTML = `<span>${grupo.texto}</span><span class="nav-caret" aria-hidden="true">▾</span>`

  const submenu = document.createElement('ul')
  submenu.className = 'nav-submenu'
  submenu.id = grupo.id

  for (const sub of permitidos) {
    const subLi = document.createElement('li')
    subLi.appendChild(crearEnlaceMenu(sub, 'nav-submenu-link', paginaActiva))
    submenu.appendChild(subLi)
  }

  btn.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    alternarDesplegable(li, '.nav-dropdown', '.nav-dropdown-toggle')
  })

  li.appendChild(btn)
  li.appendChild(submenu)
  return li
}

function construirMenuDesplegable(rolActual) {
  const navList = document.getElementById('header-nav-links')
  if (!navList) return

  navList.innerHTML = ''
  const paginaActiva = obtenerPaginaActual() || 'home'

  for (const grupo of ESTRUCTURA_MENU) {
    if (grupo.tipo === 'link') {
      if (!puedeEntrar(grupo.pagina, rolActual)) continue
      const li = document.createElement('li')
      li.className = 'nav-item'
      li.appendChild(crearEnlaceMenu(grupo, 'nav-link', paginaActiva))
      navList.appendChild(li)
    } else if (grupo.tipo === 'dropdown') {
      const grupoLi = crearGrupoDropdown(grupo, rolActual, paginaActiva)
      if (grupoLi) navList.appendChild(grupoLi)
    }
  }

  inicializarEventosGlobalesMenu()
}

async function fetchParcial(ruta) {
  try {
    const res = await fetch(ruta)
    return res.ok ? await res.text() : ''
  } catch {
    return ''
  }
}

export async function cargarParciales({ mostrarNav = true } = {}) {
  const headerCont = document.getElementById('header-container')
  const footerCont = document.getElementById('footer-container')

  if (headerCont) {
    const htmlHeader = await fetchParcial('./partials/header.html')
    if (htmlHeader) headerCont.innerHTML = htmlHeader
  }

  if (footerCont) {
    const htmlFooter = await fetchParcial('./partials/footer.html')
    if (htmlFooter) footerCont.innerHTML = htmlFooter
  }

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
    if (btnCerrar) {
      btnCerrar.addEventListener('click', (e) => {
        e.preventDefault()
        cerrarSesion()
      })
    }

    const rolActual = sesionActual.role ?? sesionActual.rol
    construirMenuDesplegable(rolActual)
  } else {
    inicializarEventosGlobalesMenu()
  }

  const seccion = document.body.dataset.seccion
  if (seccion) {
    document.querySelector(`.menu a[data-seccion="${seccion}"]`)?.classList.add('activo')
  }
}