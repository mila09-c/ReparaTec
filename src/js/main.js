import { obtenerUsuario, cerrarSesion } from './sesion.js'
import { puedeEntrar } from './permisos.js'

const obtenerPagina = () => location.pathname.split('/').pop().replace('.html', '')
const usuario = obtenerUsuario()
const paginaActual = obtenerPagina()

if (!['login', 'registro', 'index', ''].includes(paginaActual)) {
  if (!usuario) {
    location.replace('login.html')
    throw new Error('Sin sesión')
  }
  if (!puedeEntrar(paginaActual, usuario.role ?? usuario.rol)) {
    location.replace('home.html')
    throw new Error('Sin permiso para esta página')
  }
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
  etiqueta.className = `etiqueta etiqueta-${String(texto).toLowerCase().replace('en ', '').replace(/\s+/g, '-')}`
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

const DESPLEGABLES = {
  nav: { item: '.nav-dropdown', boton: '.nav-dropdown-toggle' },
  card: { item: '.card-dropdown', boton: '.card-dropdown-btn' },
}

function alternarItem(el, selectorBoton, abrir) {
  el.classList.toggle('open', abrir)
  el.querySelector(selectorBoton)?.setAttribute('aria-expanded', String(abrir))
}

function limpiarDesplegables(tipo = null, excepto = null) {
  const grupos = tipo ? [DESPLEGABLES[tipo]] : Object.values(DESPLEGABLES)
  for (const { item, boton } of grupos) {
    document.querySelectorAll(`${item}.open`).forEach((el) => {
      if (el !== excepto) alternarItem(el, boton, false)
    })
  }
}

let eventosRegistrados = false
function asegurarEventosMenu() {
  if (eventosRegistrados) return
  document.addEventListener('click', (e) => {
    const cardBtn = e.target.closest(DESPLEGABLES.card.boton)
    if (cardBtn) {
      e.preventDefault()
      e.stopPropagation()
      const cont = cardBtn.closest(DESPLEGABLES.card.item)
      if (!cont) return
      const abrir = !cont.classList.contains('open')
      limpiarDesplegables('card', abrir ? cont : null)
      alternarItem(cont, DESPLEGABLES.card.boton, abrir)
      return
    }
    for (const [clave, { item }] of Object.entries(DESPLEGABLES)) {
      if (!e.target.closest(item)) limpiarDesplegables(clave)
    }
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') limpiarDesplegables()
  })
  eventosRegistrados = true
}

function hacerLink(texto, pagina, clase, activa) {
  const a = document.createElement('a')
  a.href = `/${pagina}.html`
  a.className = `${clase}${activa === pagina ? ' activo' : ''}`
  a.dataset.pagina = pagina
  a.textContent = texto
  return a
}

function renderizarMenu(rolActual) {
  const navList = document.getElementById('header-nav-links')
  if (!navList) return
  navList.innerHTML = ''
  const activa = obtenerPagina() || 'home'

  for (const grupo of MENU) {
    if (grupo.tipo === 'link') {
      if (!puedeEntrar(grupo.pagina, rolActual)) continue
      const li = document.createElement('li')
      li.className = 'nav-item'
      li.appendChild(hacerLink(grupo.texto, grupo.pagina, 'nav-link', activa))
      navList.appendChild(li)
      continue
    }

    const permitidos = grupo.items.filter(([, p]) => puedeEntrar(p, rolActual))
    if (!permitidos.length) continue

    const li = document.createElement('li')
    li.className = 'nav-item nav-dropdown'

    const btn = document.createElement('button')
    btn.type = 'button'
    const tieneActiva = permitidos.some(([, p]) => p === activa)
    btn.className = `nav-link nav-dropdown-toggle${tieneActiva ? ' activo' : ''}`
    btn.setAttribute('aria-expanded', 'false')
    btn.setAttribute('aria-controls', grupo.id)
    btn.innerHTML = `<span>${grupo.texto}</span><span class="nav-caret" aria-hidden="true">▾</span>`

    const submenu = document.createElement('ul')
    submenu.className = 'nav-submenu'
    submenu.id = grupo.id
    for (const [texto, p] of permitidos) {
      const subLi = document.createElement('li')
      subLi.appendChild(hacerLink(texto, p, 'nav-submenu-link', activa))
      submenu.appendChild(subLi)
    }

    btn.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      const abrir = !li.classList.contains('open')
      limpiarDesplegables('nav', abrir ? li : null)
      alternarItem(li, DESPLEGABLES.nav.boton, abrir)
    })

    li.append(btn, submenu)
    navList.appendChild(li)
  }
  asegurarEventosMenu()
}

async function cargarEn(id, ruta) {
  const cont = document.getElementById(id)
  if (!cont) return
  try {
    const res = await fetch(ruta)
    if (res.ok) cont.innerHTML = await res.text()
  } catch {
    // Ignora si no existe el parcial
  }
}

export async function cargarParciales({ mostrarNav = true } = {}) {
  await Promise.all([
    cargarEn('header-container', './partials/header.html'),
    cargarEn('footer-container', './partials/footer.html'),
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
    asegurarEventosMenu()
  }

  const seccion = document.body.dataset.seccion
  if (seccion) document.querySelector(`.menu a[data-seccion="${seccion}"]`)?.classList.add('activo')
}