export const permisos = {
  // Solo admin
  'usuarios-lista': ['admin'],
  'usuario-form': ['admin'],
  'usuario-detalle': ['admin'],

  // Beneficiarios
  beneficiarios: ['admin', 'beneficiario'],
  solicitudes: ['admin', 'beneficiario'],
  evaluaciones: ['admin', 'beneficiario'],
  asignaciones: ['admin', 'beneficiario'],

  // Donadores
  donaciones: ['admin', 'donador'],
  'formulario-equipo': ['admin', 'donador'],

  // Técnicos
  diagnosticos: ['admin', 'tecnico'],
  reparaciones: ['admin', 'tecnico'],
  componentes: ['admin', 'tecnico'],

  // Compartidas (todos los roles tienen acceso a inventario de equipos)
  equipos: ['admin', 'tecnico', 'donador', 'beneficiario'],
  'detalle-equipo': ['admin', 'tecnico', 'donador', 'beneficiario'],
  'historial-equipos': ['admin', 'tecnico', 'beneficiario'],
}

export function normalizarTexto(valor, sinAcentos = true) {
  if (!valor) return ''
  const texto = String(valor).trim().toLowerCase()
  return sinAcentos ? texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : texto
}

export function puedeEntrar(pagina, rol) {
  if (!pagina) return true
  const roles = permisos[pagina]
  if (!roles) return true
  return roles.includes(normalizarTexto(rol))
}