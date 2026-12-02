import { api } from './api.js'
import {
  obtenerBeneficiarios,
  crearBeneficiario,
  obtenerSolicitudes,
  crearSolicitud,
  obtenerEquipos,
  actualizarEquipo,
  obtenerAsignaciones,
  crearAsignacion,
  obtenerEvaluaciones,
  crearEvaluacion,
  obtenerHistorialEquipos,
} from './datos.js'

function extraerLista(respuesta, clavesPosibles = []) {
  if (Array.isArray(respuesta)) return respuesta
  if (!respuesta || typeof respuesta !== 'object') return []
  for (const clave of clavesPosibles) {
    if (Array.isArray(respuesta[clave])) return respuesta[clave]
  }
  return respuesta.data ?? respuesta.rows ?? []
}

export async function obtenerBeneficiariosApi() {
  return extraerLista(await obtenerBeneficiarios(), ['beneficiarios'])
}

export async function crearBeneficiarioApi(datos) {
  return await crearBeneficiario(datos)
}

export async function obtenerSolicitudesApi() {
  return extraerLista(await obtenerSolicitudes(), ['solicitudes'])
}

export async function crearSolicitudApi(datos) {
  return await crearSolicitud(datos)
}

export async function obtenerEquiposApi() {
  return extraerLista(await obtenerEquipos(), ['equipos'])
}

export async function actualizarEstadoEquipoApi(idEquipo, nuevoEstado, equipoActual = {}) {
  try {
    return await actualizarEquipo(idEquipo, {
      ...equipoActual,
      Estado_equipo: nuevoEstado,
    })
  } catch {
    return await api.put(`/api/equipos/${idEquipo}/estado`, {
      Estado_equipo: nuevoEstado,
    })
  }
}

export async function obtenerAsignacionesApi() {
  return extraerLista(await obtenerAsignaciones(), ['asignaciones'])
}

export async function crearAsignacionApi(datos) {
  return await crearAsignacion(datos)
}

export async function obtenerEvaluacionesApi() {
  return extraerLista(await obtenerEvaluaciones(), ['evaluaciones'])
}

export async function crearEvaluacionApi(datos) {
  return await crearEvaluacion(datos)
}

export async function obtenerHistorialEquiposApi() {
  return extraerLista(await obtenerHistorialEquipos(), ['historial', 'historial_equipos'])
}