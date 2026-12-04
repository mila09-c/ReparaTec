import { cargarParciales, claseEstado } from './main.js'
import { obtenerTecnicos } from './datos_equipo.js'
import {
  obtenerDiagnosticos,
  obtenerReparaciones,
  crearReparacion,
} from './taller-datos.js'

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true })

  const diagSelect = document.getElementById('ID_Diagnostico')
  const tecSelect = document.getElementById('ID_Tecnico')
  const fechaInicioInput = document.getElementById('Fecha_inicio')
  const tbody = document.getElementById('tabla-reparaciones-body')
  const tbodyTecnicos = document.getElementById('tabla-tecnicos-body')
  const form = document.getElementById('form-reparacion')
  const mensajeEl = document.getElementById('mensaje-estado')

  if (fechaInicioInput && !fechaInicioInput.value) {
    fechaInicioInput.value = new Date().toISOString().split('T')[0]
  }

  const mostrarMensaje = (texto, esError = false) => {
    if (!mensajeEl) {
      if (esError) alert(texto)
      return
    }
    mensajeEl.innerHTML = `<div style="padding: 0.75rem 1rem; border-radius: 0.5rem; border: 1px solid ${esError ? '#dc2626' : '#16a34a'}; color: ${esError ? '#991b1b' : '#166534'}; background: ${esError ? '#fef2f2' : '#f0fdf4'};">${texto}</div>`
  }

  let diagnosticos = []
  let tecnicos = []

  const renderTecnicos = (lista) => {
    if (!tbodyTecnicos) return
    if (!lista || lista.length === 0) {
      tbodyTecnicos.innerHTML = `
        <tr>
          <td colspan="4" style="text-align: center; padding: 1.5rem;">
            No hay técnicos registrados.
          </td>
        </tr>
      `
      return
    }

    tbodyTecnicos.innerHTML = lista
      .map((t) => {
        const idTec = t.ID_Tecnico ?? t.id_tecnico ?? t.id ?? ''
        const nombre =
          t.Nombre_completo ??
          t.Nombre_Usuario ??
          t.nombre ??
          (idTec ? `Técnico #${idTec}` : 'Técnico')
        const especialidad = t.Especialidad ?? t.especialidad ?? 'N/D'
        const disponibilidad = t.Disponibilidad ?? t.disponibilidad ?? 'N/D'

        return `
          <tr>
            <td>#${idTec}</td>
            <td><strong>${nombre}</strong></td>
            <td>${especialidad}</td>
            <td><span class="${claseEstado(disponibilidad)}">${disponibilidad}</span></td>
          </tr>
        `
      })
      .join('')
  }

  const renderTabla = (lista) => {
    if (!tbody) return
    if (!lista || lista.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 1.5rem;">
            No hay reparaciones registradas.
          </td>
        </tr>
      `
      return
    }

    tbody.innerHTML = lista
      .map((r) => {
        const idRep = r.ID_Reparacion ?? r.id ?? ''
        const idDiag = r.ID_Diagnostico ?? r.id_diagnostico ?? ''
        const idTec = r.ID_Tecnico ?? r.id_tecnico ?? ''
        const diagObj = diagnosticos.find(
          (d) => Number(d.ID_Diagnostico ?? d.id) === Number(idDiag)
        )
        const tecObj = tecnicos.find(
          (t) => Number(t.ID_Tecnico ?? t.id) === Number(idTec)
        )

        const codInv = r.Codigo_inventario ?? diagObj?.Codigo_inventario ?? 'N/D'
        const eqNombre = r.Equipo_Nombre ?? diagObj?.Equipo_Nombre ?? 'Equipo N/D'
        const descTrabajo = r.Descripcion_trabajo ?? r.descripcion_trabajo ?? ''
        const prob = r.Problema_detectado ?? diagObj?.Problema_detectado ?? 'Sin diagnóstico vinculado'
        const tecNombre =
          r.Tecnico_Nombre ??
          (tecObj
            ? `Técnico #${tecObj.ID_Tecnico ?? tecObj.id} (${tecObj.Especialidad ?? tecObj.especialidad ?? ''})`
            : `Técnico #${idTec}`)
        const fInicio = r.Fecha_inicio ?? r.fecha_inicio ?? 'N/D'
        const fTermino = r.Fecha_termino ?? r.fecha_termino ?? ''
        const cEst = Number(r.Costo_estimado ?? r.costo_estimado ?? 0)
        const cFin = Number(r.Costo_final ?? r.costo_final ?? 0)
        const estadoRep = r.Estado_reparacion ?? r.estado_reparacion ?? 'N/D'

        return `
          <tr>
            <td>#${idRep}</td>
            <td><strong>${codInv}</strong><br><small>${eqNombre}</small></td>
            <td>
              <strong>${descTrabajo}</strong><br>
              <small style="opacity: 0.8;">Diag #${idDiag}: ${prob}</small>
            </td>
            <td>${tecNombre}</td>
            <td>Inicio: ${fInicio}<br><small>Fin: ${fTermino || 'Pendiente'}</small></td>
            <td>Est: $${cEst.toFixed(2)}<br><small>Final: $${cFin.toFixed(2)}</small></td>
            <td><span class="${claseEstado(estadoRep)}">${estadoRep}</span></td>
          </tr>
        `
      })
      .join('')
  }

  const cargarTodo = async () => {
    try {
      ;[diagnosticos, tecnicos] = await Promise.all([
        obtenerDiagnosticos(),
        obtenerTecnicos(),
      ])

      renderTecnicos(tecnicos)

      if (diagSelect) {
        const prevDiag = diagSelect.value
        diagSelect.innerHTML = '<option value="">Seleccione un diagnóstico...</option>'
        diagnosticos.forEach((d) => {
          const idDiag = d.ID_Diagnostico ?? d.id
          const cod = d.Codigo_inventario ?? `Diag #${idDiag}`
          const prob = d.Problema_detectado ?? d.problema_detectado ?? ''
          const option = document.createElement('option')
          option.value = idDiag
          option.textContent = `Diag #${idDiag} — ${cod} (${prob})`
          diagSelect.appendChild(option)
        })
        if (prevDiag) diagSelect.value = prevDiag
      }

      if (tecSelect) {
        const prevTec = tecSelect.value
        tecSelect.innerHTML = '<option value="">Seleccione un técnico...</option>'
        tecnicos.forEach((t) => {
          const idTec = t.ID_Tecnico ?? t.id
          const esp = t.Especialidad ?? t.especialidad ?? ''
          const disp = t.Disponibilidad ?? t.disponibilidad ?? ''
          const option = document.createElement('option')
          option.value = idTec
          option.textContent = `Técnico #${idTec} — ${esp} [${disp}]`
          tecSelect.appendChild(option)
        })
        if (prevTec) tecSelect.value = prevTec
      }

      const reparaciones = await obtenerReparaciones()
      renderTabla(reparaciones)
    } catch (error) {
      const msg = error.message || 'Error al cargar reparaciones.'
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
              ${msg}
            </td>
          </tr>
        `
      }
      if (tbodyTecnicos) {
        tbodyTecnicos.innerHTML = `
          <tr>
            <td colspan="4" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
              ${msg}
            </td>
          </tr>
        `
      }
      mostrarMensaje(msg, true)
    }
  }

  await cargarTodo()

  if (!form) return

  form.addEventListener('submit', async (e) => {
    e.preventDefault()

      ;['ID_Diagnostico', 'ID_Tecnico', 'Fecha_inicio', 'Costo_estimado', 'Estado_reparacion', 'Descripcion_trabajo'].forEach((id) => {
        const el = document.getElementById(`error-${id}`)
        if (el) el.textContent = ''
      })

    let valido = true
    const idDiag = diagSelect?.value ?? ''
    const idTec = tecSelect?.value ?? ''
    const fInicio = fechaInicioInput?.value.trim() ?? ''
    const fTermino = document.getElementById('Fecha_termino')?.value.trim() ?? ''
    const cEstimado = document.getElementById('Costo_estimado')?.value.trim() ?? ''
    const cFinal = document.getElementById('Costo_final')?.value.trim() ?? ''
    const estado = document.getElementById('Estado_reparacion')?.value ?? ''
    const desc = document.getElementById('Descripcion_trabajo')?.value.trim() ?? ''

    if (!idDiag) {
      document.getElementById('error-ID_Diagnostico').textContent = 'Seleccione un diagnóstico.'
      valido = false
    }
    if (!idTec) {
      document.getElementById('error-ID_Tecnico').textContent = 'Seleccione un técnico.'
      valido = false
    }
    if (!fInicio) {
      document.getElementById('error-Fecha_inicio').textContent = 'Indique la fecha de inicio.'
      valido = false
    }
    if (cEstimado === '' || Number(cEstimado) < 0) {
      document.getElementById('error-Costo_estimado').textContent = 'Ingrese un costo estimado válido.'
      valido = false
    }
    if (!estado) {
      document.getElementById('error-Estado_reparacion').textContent = 'Seleccione un estado.'
      valido = false
    }
    if (!desc) {
      document.getElementById('error-Descripcion_trabajo').textContent = 'Describa el trabajo realizado.'
      valido = false
    }

    if (!valido) return

    const boton = form.querySelector('button[type="submit"]')
    const textoOriginal = boton?.textContent.trim() || 'Guardar'
    if (boton) {
      boton.disabled = true
      boton.textContent = 'Guardando...'
    }

    try {
      await crearReparacion({
        ID_Diagnostico: Number(idDiag),
        ID_Tecnico: Number(idTec),
        Fecha_inicio: fInicio,
        Fecha_termino: fTermino || null,
        Descripcion_trabajo: desc,
        Costo_estimado: Number(cEstimado),
        Costo_final: cFinal ? Number(cFinal) : 0,
        Estado_reparacion: estado,
      })

      await cargarTodo()
      form.reset()
      if (fechaInicioInput) fechaInicioInput.value = new Date().toISOString().split('T')[0]
      mostrarMensaje('Reparación registrada correctamente.')
    } catch (error) {
      mostrarMensaje(error.message || 'No se pudo registrar la reparación.', true)
    } finally {
      if (boton) {
        boton.disabled = false
        boton.textContent = textoOriginal
      }
    }
  })
})