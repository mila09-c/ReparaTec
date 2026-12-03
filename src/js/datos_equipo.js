import { api } from './api.js'

function extraerLista(respuesta, clavesPosibles = []) {
  if (Array.isArray(respuesta)) return respuesta
  if (!respuesta || typeof respuesta !== 'object') return []
  for (const clave of clavesPosibles) {
    if (Array.isArray(respuesta[clave])) return respuesta[clave]
  }
  return respuesta.data ?? respuesta.rows ?? []
}

export async function obtenerCategorias() {
  return extraerLista(await api.get('/api/categorias'), ['categorias'])
}

export async function obtenerDonaciones() {
  return extraerLista(await api.get('/api/donaciones'), ['donaciones'])
}

export async function obtenerDonadores() {
  return extraerLista(await api.get('/api/donadores'), ['donadores'])
}

export async function obtenerTecnicos() {
  return extraerLista(await api.get('/api/tecnicos'), ['tecnicos'])
}

export async function obtenerBeneficiarios() {
  return extraerLista(await api.get('/api/beneficiarios'), ['beneficiarios'])
}

export async function obtenerEquipos() {
  return extraerLista(await api.get('/api/equipos'), ['equipos'])
}

export async function obtenerEquipo(id) {
  return await api.get(`/api/equipos/${id}`)
}

export async function crearEquipo(datos) {
  return await api.post('/api/equipos', datos)
}

export async function actualizarEquipo(id, datos) {
  return await api.put(`/api/equipos/${id}`, datos)
}

export async function eliminarEquipo(id) {
  return await api.delete(`/api/equipos/${id}`)
}

export async function obtenerHistorialPorEquipo(idEquipo) {
  return extraerLista(await api.get(`/api/equipos/${idEquipo}/historial`), ['historial', 'historial_equipos'])
}
export async function crearDonador(datos) {
  return await api.post('/api/donadores', datos)
}