import { cargarParciales } from './main.js'
import { obtenerDonaciones, obtenerDonadores } from './datos_equipo.js'
import { obtenerUsuario } from './sesion.js'
import { normalizarRol } from './permisos.js'

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true })

  const usuario = obtenerUsuario()
  const rol = normalizarRol(usuario?.role ?? usuario?.rol)
  const idDonadorUsuario = usuario?.ID_Donador ?? usuario?.id_donador ?? null

  const tbodyDonaciones = document.getElementById('tabla-donaciones-body')
  const tbodyDonadores = document.getElementById('tabla-donadores-body')

  let donaciones = []
  let donadores = []

  try {
    ;[donaciones, donadores] = await Promise.all([
      obtenerDonaciones(),
      obtenerDonadores(),
    ])
  } catch (error) {
    const msg = error.message || 'Error al cargar donaciones o donadores.'
    if (tbodyDonaciones) {
      tbodyDonaciones.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
            ${msg}
          </td>
        </tr>
      `
    }
    if (tbodyDonadores) {
      tbodyDonadores.innerHTML = `
        <tr>
          <td colspan="4" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
            ${msg}
          </td>
        </tr>
      `
    }
    return
  }

  const donacionesVisibles =
    rol === 'donador' && idDonadorUsuario
      ? donaciones.filter((d) => Number(d.ID_Donador ?? d.id_donador) === Number(idDonadorUsuario))
      : donaciones

  const donadoresVisibles =
    rol === 'donador' && idDonadorUsuario
      ? donadores.filter((don) => Number(don.ID_Donador ?? don.id_donador) === Number(idDonadorUsuario))
      : donadores

  if (tbodyDonaciones) {
    if (!donacionesVisibles.length) {
      tbodyDonaciones.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--color-texto-suave);">
            No hay donaciones registradas para mostrar.
          </td>
        </tr>
      `
    } else {
      tbodyDonaciones.innerHTML = donacionesVisibles
        .map((d) => {
          const idDon = d.ID_Donacion ?? d.id ?? ''
          const idDonador = d.ID_Donador ?? d.id_donador ?? ''
          const donador = donadores.find(
            (don) => Number(don.ID_Donador ?? don.id) === Number(idDonador)
          )
          return `
            <tr>
              <td>#${idDon}</td>
              <td>${d.Fecha_donacion ?? d.fecha_donacion ?? 'N/D'}</td>
              <td><strong>#${idDonador}</strong> — ${donador ? (donador.Tipo_donador ?? donador.tipo_donador ?? 'N/D') : 'N/D'}</td>
              <td>${d.Tipo_entrega ?? d.tipo_entrega ?? 'N/D'}</td>
              <td>${d.Observaciones ?? d.observaciones ?? '—'}</td>
              <td><span class="estado-pill">${d.Estado ?? d.estado ?? 'N/D'}</span></td>
              <td><a href="equipos.html" class="btn-accion-tabla">Ver equipos</a></td>
            </tr>
          `
        })
        .join('')
    }
  }

  if (tbodyDonadores) {
    if (!donadoresVisibles.length) {
      tbodyDonadores.innerHTML = `
        <tr>
          <td colspan="4" style="text-align: center; color: var(--color-texto-suave);">
            No hay donadores registrados para mostrar.
          </td>
        </tr>
      `
    } else {
      tbodyDonadores.innerHTML = donadoresVisibles
        .map(
          (don) => `
          <tr>
            <td>#${don.ID_Donador ?? don.id ?? ''}</td>
            <td><strong>${don.Tipo_donador ?? don.tipo_donador ?? 'N/D'}</strong></td>
            <td>${don.Direccion ?? don.direccion ?? 'N/D'}</td>
            <td><span class="estado-pill">${don.Estado ?? don.estado ?? 'Activo'}</span></td>
          </tr>
        `
        )
        .join('')
    }
  }
})