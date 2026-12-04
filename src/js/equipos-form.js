import { cargarParciales } from './main.js'
import { obtenerCategorias, obtenerDonaciones, crearEquipo } from './datos_equipo.js'

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true })

  const categoriaSelect = document.getElementById('ID_Categoria')
  const donacionSelect = document.getElementById('ID_Donacion')
  const fechaInput = document.getElementById('Fecha_registro')
  const form = document.getElementById('form-equipo')

  if (fechaInput && !fechaInput.value) {
    fechaInput.value = new Date().toISOString().split('T')[0]
  }

  try {
    const [categorias, donaciones] = await Promise.all([
      obtenerCategorias(),
      obtenerDonaciones(),
    ])

    categorias
      .filter((cat) => (cat.Estado ?? cat.estado ?? 'Activo') === 'Activo')
      .forEach((cat) => {
        const option = document.createElement('option')
        option.value = cat.id_categoria ?? cat.ID_Categoria ?? cat.id
        option.textContent = cat.Nombre_Categoria ?? cat.nombre_categoria ?? cat.nombre
        categoriaSelect?.appendChild(option)
      })

    donaciones.forEach((don) => {
      const idDon = don.id_donacion ?? don.ID_Donacion ?? don.id
      const option = document.createElement('option')
      option.value = idDon
      option.textContent = `#${idDon} — ${don.Fecha_donacion ?? don.fecha_donacion ?? ''} (${don.Tipo_entrega ?? don.tipo_entrega ?? ''})`
      donacionSelect?.appendChild(option)
    })
  } catch (error) {
    alert(error.message || 'Error al cargar catálogos de categorías o donaciones.')
  }

  if (!form) return

  form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const campos = [
      { id: 'Codigo_inventario', mensaje: 'El código de inventario es obligatorio.' },
      { id: 'Numero_de_serie', mensaje: 'El número de serie es obligatorio.' },
      { id: 'Marca', mensaje: 'La marca es obligatoria.' },
      { id: 'Modelo', mensaje: 'El modelo es obligatorio.' },
      { id: 'ID_Categoria', mensaje: 'Debe seleccionar una categoría.' },
      { id: 'ID_Donacion', mensaje: 'Debe seleccionar una donación.' },
      { id: 'Perfil_rendimiento', mensaje: 'Debe seleccionar un perfil de rendimiento.' },
      { id: 'Fecha_registro', mensaje: 'La fecha de registro es obligatoria.' },
      { id: 'Estado_equipo', mensaje: 'Debe seleccionar un estado para el equipo.' },
    ]

    campos.forEach(({ id }) => {
      const errorEl = document.getElementById(`error-${id}`)
      if (errorEl) errorEl.textContent = ''
    })

    let esValido = true
    const valores = {}

    campos.forEach(({ id, mensaje }) => {
      const input = document.getElementById(id)
      const errorEl = document.getElementById(`error-${id}`)
      const valor = input ? input.value.trim() : ''
      valores[id] = valor

      if (!valor) {
        if (errorEl) errorEl.textContent = mensaje
        esValido = false
      }
    })

    if (!esValido) return

    const boton = form.querySelector('button[type="submit"]')
    const textoOriginal = boton?.textContent.trim() || 'Guardar Equipo'
    if (boton) {
      boton.disabled = true
      boton.textContent = 'Guardando...'
    }

    try {
      await crearEquipo({
        Codigo_inventario: valores.Codigo_inventario,
        Numero_de_serie: valores.Numero_de_serie,
        Marca: valores.Marca,
        Modelo: valores.Modelo,
        Procesador: document.getElementById('Procesador')?.value.trim() || 'N/A',
        Memoria_ram: document.getElementById('Memoria_ram')?.value.trim() || 'N/A',
        Capacidad_almacenamiento: document.getElementById('Capacidad_almacenamiento')?.value.trim() || 'N/A',
        Sistema_operativo: document.getElementById('Sistema_operativo')?.value.trim() || 'N/A',
        Perfil_rendimiento: valores.Perfil_rendimiento,
        Fecha_registro: valores.Fecha_registro,
        Estado_equipo: valores.Estado_equipo,
        ID_Categoria: Number(valores.ID_Categoria),
        ID_Donacion: Number(valores.ID_Donacion),
      })

      window.location.href = 'equipos.html'
    } catch (error) {
      alert(error.message || 'No se pudo registrar el equipo.')
    } finally {
      if (boton) {
        boton.disabled = false
        boton.textContent = textoOriginal
      }
    }
  })
})