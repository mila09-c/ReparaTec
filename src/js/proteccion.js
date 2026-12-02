import { obtenerUsuario } from './sesion.js'
import { puedeEntrar } from './permisos.js'

export { formatearFecha, iniciales, crearEtiqueta } from './main.js'

export function verificarAccesoPagina() {
  const usuario = obtenerUsuario()
  if (!usuario) {
    location.replace('login.html')
    return false
  }

  const paginaActual = location.pathname.split('/').pop().replace('.html', '')
  const rolUsuario = usuario.role ?? usuario.rol

  if (!puedeEntrar(paginaActual, rolUsuario)) {
    location.replace('home.html')
    return false
  }

  return true
}