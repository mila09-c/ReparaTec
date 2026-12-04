import { obtenerUsuario, cerrarSesion } from './sesion.js'
import { puedeEntrar } from './permisos.js'

const obtenerPaginaActual = () => location.pathname.split('/').pop().replace('.html', '')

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
  const clase = String(texto).toLowerCase().replace('en ', '').replace(/\s+/g, '-')
  return crearElemento('span', { className: `etiqueta etiqueta-${clase}`, textContent: texto })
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

const DESPLEGABLES = [
  { item: '.nav-dropdown', boton: '.nav-dropdown-toggle' },
  { item: '.card-dropdown', boton: '.card-dropdown-btn' },
]

function crearElemento(tag, { attrs = {}, ...props } = {}, hijos = []) {
  const el = document.createElement(tag)
  Object.assign(el, props)
  for (const [clave, valor] of Object.entries(attrs)) {
    el.setAttribute(clave, valor)
  }
  if (hijos.length) el.append(...hijos)
  return el
}

function setEstadoDesplegable(contenedor, selectorBoton, abierto) {
  if (!contenedor) return
  contenedor.classList.toggle('open', abierto)
  contenedor.querySelector(selectorBoton)?.setAttribute('aria-expanded', String(abierto))
}

function cerrarMenus({ selectorItem = null, selectorBoton = null, excepto = null } = {}) {
  const objetivos = selectorItem
    ? [{ item: selectorItem, boton: selectorBoton }]
    : DESPLEGABLES

  for (const { item: selItem, boton: selBoton } of objetivos) {
    for (const el of document.querySelectorAll(`${selItem}.open`)) {
      if (el !== excepto) setEstadoDesplegable(el, selBoton, false)
    }
  }
}

function alternarDesplegable(contenedor, selItem, selBoton) {
  if (!contenedor) return
  const abrir = !contenedor.classList.contains('open')
  cerrarMenus({ selectorItem: selItem, selectorBoton: selBoton, excepto: abrir ? contenedor : null })
  setEstadoDesplegable(contenedor, selBoton, abrir)
}

function crearEnlace(texto, pagina, claseBase, paginaActiva) {
  return crearElemento('a', {
    href: `/${pagina}.html`,
    className: `${claseBase}${paginaActiva === pagina ? ' activo' : ''}`,
    dataset: { pagina },
    textContent: texto,
  })
}

let eventosMenuListos = false

function registrarEventosMenu() {
  if (eventosMenuListos) return

  document.addEventListener('click', (e) => {
    const cardBtn = e.target.closest('.card-dropdown-btn')
    if (cardBtn) {
      e.preventDefault()
      e.stopPropagation()
      alternarDesplegable(cardBtn.closest('.card-dropdown'), '.card-dropdown', '.card-dropdown-btn')
      return
    }

    for (const { item, boton } of DESPLEGABLES) {
      if (!e.target.closest(item)) cerrarMenus({ selectorItem: item, selectorBoton: boton })
    }
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarMenus()
  })

  eventosMenuListos = true
}

function crearDropdownGrupo(grupo, rolActual, paginaActiva) {
  const permitidos = grupo.items.filter(([, pagina]) => puedeEntrar(pagina, rolActual))
  if (!permitidos.length) return null

  const tieneActiva = permitidos.some(([, pagina]) => pagina === paginaActiva)
  const btn = crearElemento('button', {
    type: 'button',
    className: `nav-link nav-dropdown-toggle${tieneActiva ? ' activo' : ''}`,
    attrs: { 'aria-expanded': 'false', 'aria-controls': grupo.id },
    innerHTML: `<span>${grupo.texto}</span><span class="nav-caret" aria-hidden="true">▾</span>`,
  })

  const subHijos = permitidos.map(([texto, pagina]) =>
    crearElemento('li', {}, [crearEnlace(texto, pagina, 'nav-submenu-link', paginaActiva)])
  )
  const submenu = crearElemento('ul', { id: grupo.id, className: 'nav-submenu' }, subHijos)
  const li = crearElemento('li', { className: 'nav-item nav-dropdown' }, [btn, submenu])

  btn.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    alternarDesplegable(li, '.nav-dropdown', '.nav-dropdown-toggle')
  })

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
      const enlace = crearEnlace(grupo.texto, grupo.pagina, 'nav-link', paginaActiva)
      navList.appendChild(crearElemento('li', { className: 'nav-item' }, [enlace]))
      continue
    }

    const dropdownLi = crearDropdownGrupo(grupo, rolActual, paginaActiva)
    if (dropdownLi) navList.appendChild(dropdownLi)
  }

  registrarEventosMenu()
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
    registrarEventosMenu()
  }

  const seccion = document.body.dataset.seccion
  if (seccion) {
    document.querySelector(`.menu a[data-seccion="${seccion}"]`)?.classList.add('activo')
  }
}