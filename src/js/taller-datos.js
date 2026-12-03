import { api } from './api.js'

function extraerLista(respuesta, clavesPosibles = []) {
  if (Array.isArray(respuesta)) return respuesta
  if (!respuesta || typeof respuesta !== 'object') return []
  for (const clave of clavesPosibles) {
    if (Array.isArray(respuesta[clave])) return respuesta[clave]
  }
  return respuesta.data ?? respuesta.rows ?? []
}

export async function obtenerDiagnosticos() {
  return extraerLista(await api.get('/api/diagnosticos'), ['diagnosticos'])
}

export async function crearDiagnostico(datos) {
  return await api.post('/api/diagnosticos', datos)
}

export async function obtenerReparaciones() {
  return extraerLista(await api.get('/api/reparaciones'), ['reparaciones'])
}

export async function crearReparacion(datos) {
  return await api.post('/api/reparaciones', datos)
}

export async function obtenerComponentes() {
  return extraerLista(await api.get('/api/componentes'), ['componentes'])
}

export async function crearComponente(datos) {
  return await api.post('/api/componentes', datos)
}

export async function obtenerDetallesComponentes() {
  try {
    return extraerLista(await api.get('/api/detalles-componentes'), [
      'detalles',
      'detalles_componentes',
    ])
  } catch {
    return extraerLista(await api.get('/api/componentes/detalles'), [
      'detalles',
      'detalles_componentes',
    ])
  }
}