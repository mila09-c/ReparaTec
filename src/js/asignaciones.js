import { cargarParciales, claseEstado } from './main.js'
import {
  obtenerBeneficiariosApi,
  obtenerSolicitudesApi,
  obtenerEquiposApi,
  obtenerAsignacionesApi,
  crearAsignacionApi,
} from './asignaciones-api.js'

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true })

  const solSelect = document.getElementById('ID_Solicitud')
  const eqSelect = document.getElementById('ID_Equipo')
  const fechaProgInput = document.getElementById('Fecha_programada')
  const fechaEntInput = document.getElementById('Fecha_entrega')
  const estadoSelect = document.getElementById('Estado')
  const tbody = document.getElementById('tabla-asignaciones-body')
  const form = document.getElementById('form-asignacion')
  const mensajeEl = document.getElementById('mensaje-estado')

  if (fechaProgInput && !fechaProgInput.value) {
    fechaProgInput.value = new Date().toISOString().split('T')[0]
  }

  estadoSelect?.addEventListener('change', () => {
    if (estadoSelect.value === 'Entregada' && fechaEntInput && !fechaEntInput.value) {
      fechaEntInput.value = new Date().toISOString().split('T')[0]
    }
  })

  const mostrarMensaje = (texto, esError = false) => {
    if (!mensajeEl) return
    mensajeEl.innerHTML = `<div style="padding: 0.75rem 1rem; border-radius: 0.5rem; border: 1px solid ${esError ? '#dc2626' : '#16a34a'}; color: ${esError ? '#991b1b' : '#166534'}; background: ${esError ? '#fef2f2' : '#f0fdf4'};">${texto}</div>`
  }

  let beneficiarios = []
  let solicitudes = []
  let equipos = []
  let errorCatalogos = ''

  const cargarCatalogos = async () => {
    errorCatalogos = ''
    try {
      ;[beneficiarios, solicitudes, equipos] = await Promise.all([
        obtenerBeneficiariosApi(),
        obtenerSolicitudesApi(),
        obtenerEquiposApi(),
      ])

      if (solSelect) {
        const solPrevia = solSelect.value
        solSelect.innerHTML = '<option value="">Seleccione una solicitud...</option>'
        solicitudes.forEach((s) => {
          const idSol = s.ID_Solicitud ?? s.id_solicitud ?? s.id
          const ben = beneficiarios.find(
            (b) => Number(b.ID_Beneficiario ?? b.id_beneficiario ?? b.id) === Number(s.ID_Beneficiario ?? s.id_beneficiario)
          )
          const benLabel = ben ? (ben.Institucion ?? ben.institucion) : `Beneficiario #${s.ID_Beneficiario ?? s.id_beneficiario}`
          const option = document.createElement('option')
          option.value = idSol
          option.textContent = `Sol #${idSol} — ${benLabel} [${s.Estado ?? s.estado ?? ''}]`
          solSelect.appendChild(option)
        })
        if (solPrevia) solSelect.value = solPrevia
      }

      if (eqSelect) {
        const eqPrevio = eqSelect.value
        eqSelect.innerHTML = '<option value="">Seleccione un equipo...</option>'
        equipos.forEach((eq) => {
          const idEq = eq.ID_Equipo ?? eq.id_equipo ?? eq.id
          const cod = eq.Codigo_inventario ?? eq.codigo_inventario ?? ''
          const marca = eq.Marca ?? eq.marca ?? ''
          const modelo = eq.Modelo ?? eq.modelo ?? ''
          const estEq = eq.Estado_equipo ?? eq.estado_equipo ?? ''
          const option = document.createElement('option')
          option.value = idEq
          option.textContent = `${cod} — ${marca} ${modelo} (${estEq})`
          eqSelect.appendChild(option)
        })
        if (eqPrevio) eqSelect.value = eqPrevio
      }
    } catch (error) {
      errorCatalogos = error.message || 'Error al cargar solicitudes o equipos.'
      mostrarMensaje(errorCatalogos, true)
    }
  }

  const renderTabla = async () => {
    if (!tbody) return
    try {
      const lista = await obtenerAsignacionesApi()
      if (!lista || lista.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; padding: 1.5rem;">
              No hay asignaciones registradas.
            </td>
          </tr>
        `
        if (errorCatalogos) mostrarMensaje(errorCatalogos, true)
        return
      }

      tbody.innerHTML = lista
        .map((a) => {
          const idAsig = a.ID_Asignacion ?? a.id_asignacion ?? a.id ?? ''
          const idSol = a.ID_Solicitud ?? a.id_solicitud ?? ''
          const fechaAsig = a.Fecha_asignacion ?? a.fecha_asignacion ?? a.Fecha_programada ?? 'N/D'
          const fechaEnt = a.Fecha_entrega ?? a.fecha_entrega ?? 'Pendiente'
          const condiciones = a.Condiciones_entrega ?? a.condiciones_entrega ?? 'N/D'
          const recomendacion = a.Recomendacion ?? a.recomendacion ?? a.Recomendaciones ?? 'Sin recomendaciones'
          const estado = a.Estado ?? a.estado ?? 'N/D'

          return `
            <tr>
              <td>#${idAsig}</td>
              <td>#${idSol}</td>
              <td>${fechaAsig}</td>
              <td>${fechaEnt || 'Pendiente'}</td>
              <td>${condiciones}</td>
              <td>${recomendacion || 'Sin recomendaciones'}</td>
              <td><span class="${claseEstado(estado)}">${estado}</span></td>
            </tr>
          `
        })
        .join('')

      if (errorCatalogos) mostrarMensaje(errorCatalogos, true)
    } catch (error) {
      const msg = error.message || 'Error al cargar asignaciones.'
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
            ${msg}
          </td>
        </tr>
      `
      mostrarMensaje(errorCatalogos ? `${errorCatalogos} | ${msg}` : msg, true)
    }
  }

  await cargarCatalogos()
  await renderTabla()

  if (!form) return

  form.addEventListener('submit', async (e) => {
    e.preventDefault()

      ;['ID_Solicitud', 'ID_Equipo', 'Fecha_programada', 'Estado', 'Condiciones_entrega'].forEach((id) => {
        const el = document.getElementById(`error-${id}`)
        if (el) el.textContent = ''
      })

    const idSol = solSelect?.value ?? ''
    const idEq = eqSelect?.value ?? ''
    const fProg = fechaProgInput?.value.trim() ?? ''
    const fEnt = fechaEntInput?.value.trim() ?? ''
    const estado = estadoSelect?.value ?? ''
    const condiciones = document.getElementById('Condiciones_entrega')?.value.trim() ?? ''
    const recomendaciones = document.getElementById('Recomendaciones')?.value.trim() ?? ''

    let valido = true
    if (!idSol) {
      document.getElementById('error-ID_Solicitud').textContent = 'Seleccione una solicitud.'
      valido = false
    }
    if (!idEq) {
      document.getElementById('error-ID_Equipo').textContent = 'Seleccione un equipo.'
      valido = false
    }
    if (!fProg) {
      document.getElementById('error-Fecha_programada').textContent = 'Indique la fecha programada.'
      valido = false
    }
    if (!estado) {
      document.getElementById('error-Estado').textContent = 'Seleccione el estado.'
      valido = false
    }
    if (!condiciones) {
      document.getElementById('error-Condiciones_entrega').textContent = 'Describa las condiciones de entrega.'
      valido = false
    }

    if (!valido) return

    const eqObj = equipos.find((item) => Number(item.ID_Equipo ?? item.id_equipo ?? item.id) === Number(idEq))
    const solObj = solicitudes.find((s) => Number(s.ID_Solicitud ?? s.id_solicitud ?? s.id) === Number(idSol))
    const benObj = solObj
      ? beneficiarios.find((b) => Number(b.ID_Beneficiario ?? b.id_beneficiario ?? b.id) === Number(solObj.ID_Beneficiario ?? solObj.id_beneficiario))
      : null

    try {
      await crearAsignacionApi(
        {
          ID_Solicitud: Number(idSol),
          ID_Equipo: Number(idEq),
          Fecha_programada: fProg,
          Fecha_entrega: fEnt || null,
          Estado: estado,
          Condiciones_entrega: condiciones,
          Recomendaciones: recomendaciones,
        },
        eqObj,
        benObj ? (benObj.Institucion ?? benObj.institucion) : ''
      )

      await cargarCatalogos()
      await renderTabla()
      form.reset()
      if (fechaProgInput) fechaProgInput.value = new Date().toISOString().split('T')[0]

      const seEntrego = estado === 'Entregada' || Boolean(fEnt)
      const okMsg = seEntrego
        ? 'Asignación registrada y estado del equipo actualizado a "Asignado".'
        : 'Asignación registrada correctamente.'
      mostrarMensaje(errorCatalogos ? `${okMsg} (${errorCatalogos})` : okMsg, Boolean(errorCatalogos))
    } catch (error) {
      mostrarMensaje(error.message || 'No se pudo guardar la asignación.', true)
    }
  })
})