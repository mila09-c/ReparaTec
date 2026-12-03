const CLAVE = 'sesion'

export function guardarSesion(token, usuario) {
  localStorage.setItem(CLAVE, JSON.stringify({ token, usuario }))
}

function leerSesion() {
  const texto = localStorage.getItem(CLAVE)
  if (!texto) return null
  try {
    return JSON.parse(texto)
  } catch {
    localStorage.removeItem(CLAVE)
    return null
  }
}

export function obtenerToken() {
  return leerSesion()?.token ?? null
}

export function obtenerUsuario() {
  return leerSesion()?.usuario ?? null
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVE)
  location.href = 'login.html'
}