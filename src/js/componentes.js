import { cargarParciales } from './main.js'
import {
  obtenerComponentes,
  obtenerDetallesComponentes,
  crearComponente,
} from './taller-datos.js'

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true })

  const tbodyComponentes = document.getElementById('tabla-componentes-body')
  const tbodyDetalles = document.getElementById('tabla-detalles-componentes-body')
  const form = document.getElementById('form-componente')
  const mensajeEl = document.getElementById('mensaje-estado')

  const mostrarMensaje = (texto, esError = false) => {
    if (!mensajeEl) {
      if (esError) alert(texto)
      return
    }
    mensajeEl.innerHTML = `<div style="padding: 0.75rem 1rem; border-radius: 0.5rem; border: 1px solid ${esError ? '#dc2626' : '#16a34a'}; color: ${esError ? '#991b1b' : '#166534'}; background: ${esError ? '#fef2f2' : '#f0fdf4'};">${texto}</div>`
  }

  const renderComponentes = (lista) => {
    if (!tbodyComponentes) return
    if (!lista || lista.length === 0) {
      tbodyComponentes.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 1.5rem;">
            No hay componentes registrados.
          </td>
        </tr>
      `
      return
    }

    tbodyComponentes.innerHTML = lista
      .map(
        (c) => `
        <tr>
          <td>#${c.ID_Componente ?? c.id ?? ''}</td>
          <td><strong>${c.Nombre_componente ?? c.nombre_componente ?? c.nombre ?? 'N/D'}</strong></td>
          <td>${c.Marca ?? c.marca ?? ''} ${c.Modelo ?? c.modelo ?? ''}</td>
          <td>${c.Numero_de_serie ?? c.numero_de_serie ?? 'N/D'}</td>
          <td>${c.Descripcion ?? c.descripcion ?? '—'}</td>
          <td>$${Number(c.Precio ?? c.precio ?? 0).toFixed(2)}</td>
          <td><span class="estado-pill">${c.Existencia ?? c.existencia ?? 0} uds</span></td>
        </tr>
      `
      )
      .join('')
  }

  const renderDetalles = (lista) => {
    if (!tbodyDetalles) return
    if (!lista || lista.length === 0) {
      tbodyDetalles.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 1.5rem;">
            No hay detalles de componentes utilizados en reparaciones.
          </td>
        </tr>
      `
      return
    }

    tbodyDetalles.innerHTML = lista
      .map((d) => {
        const cant = Number(d.Cantidad_utilizada ?? d.cantidad_utilizada ?? 0)
        const costo = Number(d.Costo_unitario ?? d.costo_unitario ?? 0)
        const subtotal = Number(d.Subtotal ?? d.subtotal ?? cant * costo)

        return `
          <tr>
            <td>#${d.ID_Detalle ?? d.id ?? ''}</td>
            <td><strong>${d.Reparacion_Label ?? `Reparación #${d.ID_Reparacion ?? d.id_reparacion ?? ''}`}</strong><br><small>${d.Equipo_Label ?? ''}</small></td>
            <td>${d.Nombre_componente ?? d.nombre_componente ?? `Componente #${d.ID_Componente ?? d.id_componente ?? ''}`}</td>
            <td>${cant}</td>
            <td>$${costo.toFixed(2)}</td>
            <td><strong>$${subtotal.toFixed(2)}</strong></td>
          </tr>
        `
      })
      .join('')
  }

  let listaComponentes = []

  const cargarDatos = async () => {
    try {
      const [componentes, detalles] = await Promise.all([
        obtenerComponentes(),
        obtenerDetallesComponentes(),
      ])
      listaComponentes = [...componentes]
      renderComponentes(listaComponentes)
      renderDetalles(detalles)
    } catch (error) {
      const msg = error.message || 'Error al cargar componentes.'
      if (tbodyComponentes) {
        tbodyComponentes.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
              ${msg}
            </td>
          </tr>
        `
      }
      if (tbodyDetalles) {
        tbodyDetalles.innerHTML = `
          <tr>
            <td colspan="6" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
              ${msg}
            </td>
          </tr>
        `
      }
      mostrarMensaje(msg, true)
    }
  }

  await cargarDatos()

  if (!form) return

  form.addEventListener('submit', async (e) => {
    e.preventDefault()

    ;['Nombre_componente', 'Marca', 'Modelo', 'Numero_de_serie', 'Precio', 'Existencia'].forEach((id) => {
      const el = document.getElementById(`error-${id}`)
      if (el) el.textContent = ''
    })

    let valido = true
    const nombre = document.getElementById('Nombre_componente')?.value.trim() ?? ''
    const marca = document.getElementById('Marca')?.value.trim() ?? ''
    const modelo = document.getElementById('Modelo')?.value.trim() ?? ''
    const serie = document.getElementById('Numero_de_serie')?.value.trim() ?? ''
    const precio = document.getElementById('Precio')?.value.trim() ?? ''
    const existencia = document.getElementById('Existencia')?.value.trim() ?? ''
    const descripcion = document.getElementById('Descripcion')?.value.trim() ?? ''

    if (!nombre) {
      document.getElementById('error-Nombre_componente').textContent = 'Ingrese el nombre del componente.'
      valido = false
    }
    if (!marca) {
      document.getElementById('error-Marca').textContent = 'Ingrese la marca.'
      valido = false
    }
    if (!modelo) {
      document.getElementById('error-Modelo').textContent = 'Ingrese el modelo.'
      valido = false
    }
    if (!serie) {
      document.getElementById('error-Numero_de_serie').textContent = 'Ingrese el número de serie.'
      valido = false
    }
    if (precio === '' || Number(precio) < 0) {
      document.getElementById('error-Precio').textContent = 'Ingrese un precio válido.'
      valido = false
    }
    if (existencia === '' || Number(existencia) < 0) {
      document.getElementById('error-Existencia').textContent = 'Ingrese una existencia válida.'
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
      await crearComponente({
        Nombre_componente: nombre,
        Marca: marca,
        Modelo: modelo,
        Numero_de_serie: serie,
        Descripcion: descripcion || null,
        Precio: Number(precio),
        Existencia: Number(existencia),
      })

      await cargarDatos()
      form.reset()
      mostrarMensaje('Componente registrado correctamente.')
    } catch (error) {
      mostrarMensaje(error.message || 'No se pudo registrar el componente.', true)
    } finally {
      if (boton) {
        boton.disabled = false
        boton.textContent = textoOriginal
      }
    }
  })
})