import { cargarParciales, claseEstado } from './main.js'
import { obtenerEquipos } from './datos_equipo.js'

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true })

  const tbody = document.getElementById('tabla-equipos-body')
  if (!tbody) return

  try {
    const equipos = await obtenerEquipos()

    if (!equipos || equipos.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="empty-state" style="text-align: center; padding: 2rem;">
            <p>No hay equipos registrados en el sistema actualmente.</p>
            <a href="formulario-equipo.html" class="btn-positivo" style="margin-top: 1rem;">Registrar el primer equipo</a>
          </td>
        </tr>
      `
      return
    }

    tbody.innerHTML = equipos
      .map((eq) => {
        const idEq = eq.ID_Equipo ?? eq.id ?? ''
        const codInv = eq.Codigo_inventario ?? eq.codigo_inventario ?? 'N/D'
        const marca = eq.Marca ?? eq.marca ?? ''
        const modelo = eq.Modelo ?? eq.modelo ?? ''
        const categoria = eq.Nombre_Categoria ?? eq.nombre_categoria ?? 'Sin categoría'
        const procesador = eq.Procesador ?? eq.procesador ?? 'N/D'
        const ram = eq.Memoria_ram ?? eq.memoria_ram ?? 'N/D'
        const so = eq.Sistema_operativo ?? eq.sistema_operativo ?? 'N/D'
        const estado = eq.Estado_equipo ?? eq.estado_equipo ?? 'N/D'

        return `
          <tr>
            <td><strong>${codInv}</strong></td>
            <td>${marca} ${modelo} <small style="display:block; opacity:0.75;">${categoria}</small></td>
            <td>${procesador} / ${ram}</td>
            <td>${so}</td>
            <td><span class="${claseEstado(estado)}">${estado}</span></td>
            <td>
              <a href="detalle-equipo.html?id=${idEq}" class="btn-accion-tabla">Ver detalle</a>
            </td>
          </tr>
        `
      })
      .join('')
  } catch (error) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 2rem; color: #b91c1c;">
          ${error.message || 'Error al cargar equipos.'}
        </td>
      </tr>
    `
  }
})