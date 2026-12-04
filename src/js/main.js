import { obtenerUsuario, cerrarSesion } from './sesion.js'
import { puedeEntrar } from './permisos.js'

const usuario = obtenerUsuario()
const paginaActual = location.pathname.split('/').pop().replace('.html', '')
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

export async function cargarParciales({ mostrarNav = true } = {}) {
  const headerCont = document.getElementById('header-container')
  const footerCont = document.getElementById('footer-container')

  if (headerCont) {
    try {
      const res = await fetch('./partials/header.html')
      if (res.ok) headerCont.innerHTML = await res.text()
    } catch {
      // Si el header ya está en el HTML o falla la carga, no rompe el flujo
    }
  }

  if (footerCont) {
    try {
      const res = await fetch('./partials/footer.html')
      if (res.ok) footerCont.innerHTML = await res.text()
    } catch {
      // No rompe el flujo si no hay footer parcial
    }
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
    for (const enlace of document.querySelectorAll('.menu a')) {
      const href = enlace.getAttribute('href')
      if (!href || href === '#') continue
      const pagina = href.split('/').pop().split('?')[0].replace('.html', '')
      if (!puedeEntrar(pagina, rolActual)) {
        enlace.closest('li')?.remove()
        enlace.remove()
      }
    }
  }

  const seccion = document.body.dataset.seccion
  if (seccion) {
    document.querySelector(`.menu a[data-seccion="${seccion}"]`)?.classList.add('activo')
  }
}