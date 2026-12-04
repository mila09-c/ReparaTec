import { cargarParciales, claseEstado } from './main.js'
import { obtenerEquipo, obtenerHistorialPorEquipo } from './datos_equipo.js'

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true })

  const container = document.getElementById('detalle-container')
  const tbodyHistorial = document.getElementById('tabla-historial-equipo')
  const tbodyReparaciones = document.getElementById('tabla-reparaciones-equipo')
  const params = new URLSearchParams(window.location.search)
  const idEquipo = params.get('id')

  if (!idEquipo) {
    if (container) {
      container.innerHTML = `
        <div class="empty-state" style="text-align: center;">
          <h2>ID no especificado</h2>
          <p>No se proporcionó un identificador de equipo en la dirección URL.</p>
          <a href="equipos.html" class="btn-positivo" style="margin-top: 1rem;">Regresar a la lista</a>
        </div>
      `
    }
    return
  }

  let equipo = null
  try {
    equipo = await obtenerEquipo(idEquipo)
  } catch (error) {
    if (container) {
      container.innerHTML = `
        <div class="empty-state" style="text-align: center;">
          <h2>Error al consultar el equipo</h2>
          <p style="color: #b91c1c;">${error.message}</p>
          <a href="equipos.html" class="btn-positivo" style="margin-top: 1rem;">Regresar a la lista</a>
        </div>
      `
    }
    return
  }

  if (!equipo) {
    if (container) {
      container.innerHTML = `
        <div class="empty-state" style="text-align: center;">
          <h2>Registro no encontrado</h2>
          <p>El equipo solicitado con ID <strong>#${idEquipo}</strong> no existe o fue eliminado de la base de datos.</p>
          <a href="equipos.html" class="btn-positivo" style="margin-top: 1rem;">Regresar a la lista</a>
        </div>
      `
    }
    return
  }

  const idEq = equipo.ID_Equipo ?? equipo.id ?? idEquipo
  const categoria = equipo.Nombre_Categoria ?? equipo.nombre_categoria ?? 'Sin categoría'
  const donacionInfo = equipo.Donacion_Info ?? equipo.donacion_info ?? 'N/D'
  const estadoEq = equipo.Estado_equipo ?? equipo.estado_equipo ?? 'N/D'
  const codInv = equipo.Codigo_inventario ?? equipo.codigo_inventario ?? 'N/D'
  const numSerie = equipo.Numero_de_serie ?? equipo.numero_de_serie ?? 'N/D'
  const marca = equipo.Marca ?? equipo.marca ?? ''
  const modelo = equipo.Modelo ?? equipo.modelo ?? ''
  const procesador = equipo.Procesador ?? equipo.procesador
  const ram = equipo.Memoria_ram ?? equipo.memoria_ram
  const almacenamiento = equipo.Capacidad_almacenamiento ?? equipo.capacidad_almacenamiento
  const so = equipo.Sistema_operativo ?? equipo.sistema_operativo
  const perfil = equipo.Perfil_rendimiento ?? equipo.perfil_rendimiento
  const fechaReg = equipo.Fecha_registro ?? equipo.fecha_registro

  if (container) {
    container.innerHTML = `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; border-bottom: 1px solid var(--color-borde); padding-bottom: 1rem;">
          <div>
            <span style="font-size: 0.85rem; color: var(--color-primario); font-weight: 600;">EQUIPO #${idEq} · ${categoria}</span>
            <h1 style="font-size: 1.5rem; font-weight: 700;">${marca} ${modelo}</h1>
          </div>
          <span class="${claseEstado(estadoEq)}">${estadoEq}</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; font-size: 0.95rem;">
          <div><strong>Código de inventario:</strong><br>${codInv}</div>
          <div><strong>Número de serie:</strong><br>${numSerie}</div>
          <div><strong>Categoría:</strong><br>${categoria}</div>
          <div><strong>Donación:</strong><br>${donacionInfo}</div>
          <div><strong>Procesador:</strong><br>${procesador || 'No especificado'}</div>
          <div><strong>Memoria RAM:</strong><br>${ram || 'No especificada'}</div>
          <div><strong>Almacenamiento:</strong><br>${almacenamiento || 'No especificado'}</div>
          <div><strong>Sistema Operativo:</strong><br>${so || 'No especificado'}</div>
          <div><strong>Perfil de rendimiento:</strong><br>${perfil || 'No especificado'}</div>
          <div><strong>Fecha de registro:</strong><br>${fechaReg || 'No especificada'}</div>
        </div>
      </div>
    `
  }

  if (tbodyReparaciones) {
    tbodyReparaciones.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 1.25rem;">
          Sin diagnósticos o reparaciones registradas para este equipo.
        </td>
      </tr>
    `
  }

  if (tbodyHistorial) {
    try {
      const historial = await obtenerHistorialPorEquipo(idEquipo)
      if (!historial || historial.length === 0) {
        tbodyHistorial.innerHTML = `
          <tr>
            <td colspan="5" style="text-align: center; padding: 1.25rem;">
              No hay movimientos registrados en el historial de este equipo.
            </td>
          </tr>
        `
      } else {
        tbodyHistorial.innerHTML = historial
          .map((mov) => {
            const tipoMov = mov.Tipo_movimiento ?? mov.tipo_movimiento ?? 'N/D'
            return `
            <tr>
              <td>${mov.Fecha_movimiento ?? mov.fecha_movimiento ?? 'N/D'}</td>
              <td><span class="${claseEstado(tipoMov)}">${tipoMov}</span></td>
              <td>${mov.Descripcion ?? mov.descripcion ?? ''}</td>
              <td>${mov.Ubicacion_anterior ?? mov.ubicacion_anterior ?? 'N/D'}</td>
              <td>${mov.Ubicacion_nueva ?? mov.ubicacion_nueva ?? 'N/D'}</td>
            </tr>
          `
          })
          .join('')
      }
    } catch (error) {
      tbodyHistorial.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; padding: 1.25rem; color: #b91c1c;">
            ${error.message}
          </td>
        </tr>
      `
    }
  }
})