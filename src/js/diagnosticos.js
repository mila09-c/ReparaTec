import { cargarParciales } from './main.js'
import { obtenerEquipos } from './datos_equipo.js'
import { obtenerDiagnosticos, crearDiagnostico } from './taller-datos.js'

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true })

  const equipoSelect = document.getElementById('ID_Equipo')
  const fechaInput = document.getElementById('Fecha_diagnostico')
  const tbody = document.getElementById('tabla-diagnosticos-body')
  const form = document.getElementById('form-diagnostico')
  const mensajeEl = document.getElementById('mensaje-estado')

  if (fechaInput && !fechaInput.value) {
    fechaInput.value = new Date().toISOString().split('T')[0]
  }

  const mostrarMensaje = (texto, esError = false) => {
    if (!mensajeEl) {
      if (esError) alert(texto)
      return
    }
    mensajeEl.innerHTML = `<div style="padding: 0.75rem 1rem; border-radius: 0.5rem; border: 1px solid ${esError ? '#dc2626' : '#16a34a'}; color: ${esError ? '#991b1b' : '#166534'}; background: ${esError ? '#fef2f2' : '#f0fdf4'};">${texto}</div>`
  }

  const getEquipoId = (eq) =>
    eq?.ID_Equipo ?? eq?.id_equipo ?? eq?.idEquipo ?? eq?.id ?? ''

  const getEquipoCodigo = (eq) =>
    eq?.Codigo_inventario ?? eq?.codigo_inventario ?? eq?.codigoInventario ?? ''

  const getEquipoNombre = (eq) => {
    if (!eq) return ''
    const marca = eq.Marca ?? eq.marca ?? ''
    const modelo = eq.Modelo ?? eq.modelo ?? ''
    const combinado = `${marca} ${modelo}`.trim()
    return (
      (combinado ||
        eq.Equipo_Nombre ||
        eq.equipo_nombre ||
        eq.nombreEquipo ||
        eq.nombre ||
        eq.tipo) ??
      `Equipo #${getEquipoId(eq)}`
    )
  }

  const formatearEtiquetaEquipo = (eq) => {
    const codigo = getEquipoCodigo(eq)
    const nombre = getEquipoNombre(eq)
    if (codigo && nombre) return `${codigo} — ${nombre}`
    return codigo || nombre || `Equipo #${getEquipoId(eq)}`
  }

  let equipos = []

  const renderTabla = (lista) => {
    if (!tbody) return
    if (!lista || lista.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 1.5rem;">
            No hay diagnósticos registrados.
          </td>
        </tr>
      `
      return
    }

    tbody.innerHTML = lista
      .map((d) => {
        const idDiag = d.ID_Diagnostico ?? d.id_diagnostico ?? d.idDiagnostico ?? d.id ?? ''
        const idEq = d.ID_Equipo ?? d.id_equipo ?? d.idEquipo ?? ''
        const eqObj = equipos.find((item) => Number(getEquipoId(item)) === Number(idEq))
        const codInv =
          d.Codigo_inventario ??
          d.codigo_inventario ??
          d.codigoInventario ??
          getEquipoCodigo(eqObj) ??
          'N/D'
        const eqNombre =
          d.Equipo_Nombre ??
          d.equipo_nombre ??
          d.nombreEquipo ??
          (eqObj ? getEquipoNombre(eqObj) : `Equipo #${idEq}`)
        const fecha = d.Fecha_diagnostico ?? d.fecha_diagnostico ?? d.fechaDiagnostico ?? 'N/D'
        const problema = d.Problema_detectado ?? d.problema_detectado ?? d.problemaDetectado ?? ''
        const estadoBase = d.Estado_base ?? d.estado_base ?? d.estadoBase ?? 'N/D'
        const refaccion =
          d.Refaccion_requerida ?? d.refaccion_requerida ?? d.refaccionRequerida ?? 'Ninguna'
        const obs = d.Observaciones ?? d.observaciones ?? '—'

        return `
          <tr>
            <td>#${idDiag}</td>
            <td><strong>${codInv}</strong> · ${eqNombre}</td>
            <td>${fecha}</td>
            <td>${problema}</td>
            <td><span class="estado-pill">${estadoBase}</span></td>
            <td>${refaccion || 'Ninguna'}</td>
            <td>${obs || '—'}</td>
          </tr>
        `
      })
      .join('')
  }

  const cargarTodo = async () => {
    try {
      let diagnosticos = []
      const [resEquipos, resDiagnosticos] = await Promise.all([
        obtenerEquipos(),
        obtenerDiagnosticos(),
      ])

      equipos = Array.isArray(resEquipos) ? resEquipos : (resEquipos?.data ?? [])
      diagnosticos = Array.isArray(resDiagnosticos)
        ? resDiagnosticos
        : (resDiagnosticos?.data ?? [])

      if (equipoSelect) {
        const prevEq = equipoSelect.value
        equipoSelect.innerHTML = '<option value="">Seleccione un equipo...</option>'
        equipos.forEach((eq) => {
          const idEq = getEquipoId(eq)
          const option = document.createElement('option')
          option.value = idEq
          option.textContent = formatearEtiquetaEquipo(eq)
          equipoSelect.appendChild(option)
        })
        if (prevEq) equipoSelect.value = prevEq
      }

      renderTabla(diagnosticos)
    } catch (error) {
      const msg = error.message || 'Error al cargar diagnósticos.'
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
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

    ;['ID_Equipo', 'Fecha_diagnostico', 'Estado_base', 'Problema_detectado'].forEach((id) => {
      const el = document.getElementById(`error-${id}`)
      if (el) el.textContent = ''
    })

    let valido = true
    const idEq = equipoSelect?.value ?? ''
    const fecha = fechaInput?.value.trim() ?? ''
    const estadoBase = document.getElementById('Estado_base')?.value ?? ''
    const problema = document.getElementById('Problema_detectado')?.value.trim() ?? ''
    const refaccion = document.getElementById('Refaccion_requerida')?.value.trim() ?? ''
    const observaciones = document.getElementById('Observaciones')?.value.trim() ?? ''

    if (!idEq) {
      document.getElementById('error-ID_Equipo').textContent = 'Seleccione un equipo.'
      valido = false
    }
    if (!fecha) {
      document.getElementById('error-Fecha_diagnostico').textContent = 'Indique la fecha.'
      valido = false
    }
    if (!estadoBase) {
      document.getElementById('error-Estado_base').textContent = 'Seleccione el estado base.'
      valido = false
    }
    if (!problema) {
      document.getElementById('error-Problema_detectado').textContent = 'Describa el problema detectado.'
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
      await crearDiagnostico({
        ID_Equipo: Number(idEq),
        Fecha_diagnostico: fecha,
        Estado_base: estadoBase,
        Problema_detectado: problema,
        Refaccion_requerida: refaccion || null,
        Observaciones: observaciones || null,
      })

      await cargarTodo()
      form.reset()
      if (fechaInput) fechaInput.value = new Date().toISOString().split('T')[0]
      mostrarMensaje('Diagnóstico registrado correctamente.')
    } catch (error) {
      mostrarMensaje(error.message || 'No se pudo guardar el diagnóstico.', true)
    } finally {
      if (boton) {
        boton.disabled = false
        boton.textContent = textoOriginal
      }
    }
  })
})