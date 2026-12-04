import { api } from './api.js'
import { guardarSesion, obtenerUsuario } from './sesion.js'

if (obtenerUsuario()) {
  location.replace('home.html')
}

const formulario = document.querySelector('#form-login')
const error = document.querySelector('#error-login')
const errorCorreo = document.querySelector('#error-Correo')
const errorContrasena = document.querySelector('#error-Contrasena')
const boton = formulario.querySelector('button')
const textoOriginal = boton.textContent.trim() || 'Iniciar sesión'

function ocultarErrores() {
  error.hidden = true
  error.textContent = ''

  if (errorCorreo) {
    errorCorreo.hidden = true
    errorCorreo.textContent = ''
  }

  if (errorContrasena) {
    errorContrasena.hidden = true
    errorContrasena.textContent = ''
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  ocultarErrores()

  const datos = Object.fromEntries(new FormData(formulario))
  const correo = datos.email?.trim() ?? ''
  const password = datos.password ?? ''
  let invalido = false

  if (!correo) {
    if (errorCorreo) {
      errorCorreo.textContent = 'Ingresa tu correo electrónico.'
      errorCorreo.hidden = false
    }
    invalido = true
  }

  if (!password) {
    if (errorContrasena) {
      errorContrasena.textContent = 'Ingresa tu contraseña.'
      errorContrasena.hidden = false
    }
    invalido = true
  }

  if (invalido) return

  boton.disabled = true
  boton.textContent = 'Entrando...'

  try {
    const respuesta = await api.post('/api/auth/login', {
      email: correo,
      password,
    })

    const usuario = respuesta.user ?? respuesta.usuario
    guardarSesion(respuesta.token, usuario)
    location.href = 'home.html'
  } catch (e) {
    error.textContent = e.message
    error.hidden = false
  } finally {
    boton.disabled = false
    boton.textContent = textoOriginal
  }
})