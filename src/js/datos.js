import { api } from './api.js'

// Autenticación y perfil
export function login(credenciales) {
  return api.post('/api/auth/login', credenciales)
}

export function registrarUsuario(datos) {
  return api.post('/api/auth/registro', datos)
}

export function obtenerPerfil() {
  return api.get('/api/auth/yo')
}

// Catálogos / Módulos de UI
export async function obtenerModulos() {
  return [
    { id: 1, titulo: 'Usuarios', descripcion: 'Gestión de cuentas y roles', ruta: 'usuarios-lista.html', total: 0 },
    { id: 2, titulo: 'Inventario de Equipos', descripcion: 'Equipos registrados y estados', ruta: 'equipos.html', total: 0 },
    { id: 3, titulo: 'Reparaciones', descripcion: 'Seguimiento técnico de equipos', ruta: 'reparaciones.html', total: 0 },
    { id: 4, titulo: 'Refacciones', descripcion: 'Control de piezas y componentes', ruta: 'componentes.html', total: 0 },
    { id: 5, titulo: 'Donaciones', descripcion: 'Registro de equipos donados', ruta: 'donaciones.html', total: 0 },
    { id: 6, titulo: 'Solicitudes', descripcion: 'Solicitudes de beneficiarios', ruta: 'solicitudes.html', total: 0 },
  ]
}

export async function obtenerRoles() {
  return [
    { id: 1, nombre: 'admin', descripcion: 'Administrador del sistema', estado: 'Activo' },
    { id: 2, nombre: 'tecnico', descripcion: 'Diagnóstico y reparación de equipos', estado: 'Activo' },
    { id: 3, nombre: 'donador', descripcion: 'Registro de donaciones', estado: 'Activo' },
    { id: 4, nombre: 'beneficiario', descripcion: 'Consulta y solicitudes', estado: 'Activo' },
  ]
}

// Usuarios
export function obtenerUsuarios() {
  return api.get('/api/usuarios')
}

export function obtenerUsuario(id) {
  return api.get(`/api/usuarios/${id}`)
}

export function crearUsuario(datos) {
  return api.post('/api/usuarios', datos)
}

export function actualizarUsuario(id, datos) {
  return api.put(`/api/usuarios/${id}`, datos)
}

export function eliminarUsuario(id) {
  return api.delete(`/api/usuarios/${id}`)
}

// Equipos
export function obtenerEquipos() {
  return api.get('/api/equipos')
}

export function obtenerEquipo(id) {
  return api.get(`/api/equipos/${id}`)
}

export function crearEquipo(datos) {
  return api.post('/api/equipos', datos)
}

export function actualizarEquipo(id, datos) {
  return api.put(`/api/equipos/${id}`, datos)
}

export function eliminarEquipo(id) {
  return api.delete(`/api/equipos/${id}`)
}

export function obtenerHistorialEquipos() {
  return api.get('/api/historial-equipos')
}

export function obtenerHistorialEquipo(id) {
  return api.get(`/api/equipos/${id}/historial`)
}

export function obtenerComponentesPorEquipo(id) {
  return api.get(`/api/equipos/${id}/componentes`)
}

// Componentes / Refacciones
export function obtenerComponentes() {
  return api.get('/api/componentes')
}

export function crearComponente(datos) {
  return api.post('/api/componentes', datos)
}

export function eliminarComponente(id) {
  return api.delete(`/api/componentes/${id}`)
}

export function obtenerRefacciones() {
  return api.get('/api/refacciones')
}

export function obtenerRefaccion(id) {
  return api.get(`/api/refacciones/${id}`)
}

export function crearRefaccion(datos) {
  return api.post('/api/refacciones', datos)
}

export function actualizarRefaccion(id, datos) {
  return api.put(`/api/refacciones/${id}`, datos)
}

export function eliminarRefaccion(id) {
  return api.delete(`/api/refacciones/${id}`)
}

// Reparaciones
export function obtenerReparaciones() {
  return api.get('/api/reparaciones')
}

export function obtenerReparacion(id) {
  return api.get(`/api/reparaciones/${id}`)
}

export function crearReparacion(datos) {
  return api.post('/api/reparaciones', datos)
}

export function actualizarReparacion(id, datos) {
  return api.put(`/api/reparaciones/${id}`, datos)
}

export function eliminarReparacion(id) {
  return api.delete(`/api/reparaciones/${id}`)
}

// Diagnósticos y evaluaciones
export function obtenerDiagnosticos() {
  return api.get('/api/diagnosticos')
}

export function crearDiagnostico(datos) {
  return api.post('/api/diagnosticos', datos)
}

export function obtenerEvaluaciones() {
  return api.get('/api/evaluaciones')
}

export function crearEvaluacion(datos) {
  return api.post('/api/evaluaciones', datos)
}

// Donaciones
export function obtenerDonaciones() {
  return api.get('/api/donaciones')
}

export function obtenerDonacion(id) {
  return api.get(`/api/donaciones/${id}`)
}

export function crearDonacion(datos) {
  return api.post('/api/donaciones', datos)
}

export function actualizarDonacion(id, datos) {
  return api.put(`/api/donaciones/${id}`, datos)
}

export function eliminarDonacion(id) {
  return api.delete(`/api/donaciones/${id}`)
}

// Beneficiarios y solicitudes
export function obtenerBeneficiarios() {
  return api.get('/api/beneficiarios')
}

export function crearBeneficiario(datos) {
  return api.post('/api/beneficiarios', datos)
}

export function actualizarBeneficiario(id, datos) {
  return api.put(`/api/beneficiarios/${id}`, datos)
}

export function obtenerSolicitudes() {
  return api.get('/api/solicitudes')
}

export function crearSolicitud(datos) {
  return api.post('/api/solicitudes', datos)
}

export function actualizarSolicitud(id, datos) {
  return api.put(`/api/solicitudes/${id}`, datos)
}

export function eliminarSolicitud(id) {
  return api.delete(`/api/solicitudes/${id}`)
}

// Asignaciones
export function obtenerAsignaciones() {
  return api.get('/api/asignaciones')
}

export function crearAsignacion(datos) {
  return api.post('/api/asignaciones', datos)
}

// Contacto
export function enviarContacto(datos) {
  return api.post('/api/contacto', datos)
}