const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function guardarSesion(token, usuario) {
  localStorage.setItem('token', token)
  localStorage.setItem('usuario', JSON.stringify(usuario))
}

function obtenerToken() {
  return localStorage.getItem('token')
}

function obtenerUsuario() {
  const raw = localStorage.getItem('usuario')
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem('usuario')
    return null
  }
}

function estaAutenticado() {
  return Boolean(obtenerToken() && obtenerUsuario())
}

function esAdmin() {
  const usuario = obtenerUsuario()
  return usuario?.rol === 'admin'
}

function cerrarSesion() {
  localStorage.removeItem('token')
  localStorage.removeItem('usuario')
  window.location.href = 'login.html'
}

/**
 * Redirige a login.html si no hay sesión iniciada.
 * Pensada para pantallas protegidas (ej. mis-pedidos.html, admin.html).
 */
function requerirSesion() {
  if (!estaAutenticado()) {
    window.location.href = 'login.html'
    return false
  }
  return true
}

/**
 * Redirige a login.html si no hay sesión, o a index.html si el rol no es admin.
 */
function requerirAdmin() {
  if (!estaAutenticado()) {
    window.location.href = 'login.html'
    return false
  }
  if (!esAdmin()) {
    window.location.href = 'index.html'
    return false
  }
  return true
}

/**
 * Evita mostrar login o registro si el usuario ya inició sesión.
 */
function redirigirSiAutenticado() {
  if (estaAutenticado()) {
    window.location.href = 'index.html'
    return true
  }
  return false
}

/**
 * Actualiza los enlaces de navegación según el estado de sesión y rol del usuario.
 */
function actualizarNavegacion() {
  const autenticado = estaAutenticado()
  const usuario = obtenerUsuario()
  const admin = esAdmin()

  const navMisPedidos = document.getElementById('nav-mis-pedidos')
  const navAdmin = document.getElementById('nav-admin')
  const navCarrito = document.getElementById('nav-carrito')
  const navGuest = document.getElementById('nav-guest')
  const navUser = document.getElementById('nav-user')
  const navUserName = document.getElementById('nav-user-name')
  const navUserRol = document.getElementById('nav-user-rol')
  const btnLogout = document.getElementById('btn-logout')

  if (navMisPedidos) {
    navMisPedidos.classList.toggle('hidden', !autenticado || admin)
  }

  if (navAdmin) {
    navAdmin.classList.toggle('hidden', !admin)
  }

  if (navCarrito) {
    navCarrito.classList.toggle('hidden', admin)
  }

  if (navGuest) {
    navGuest.classList.toggle('hidden', autenticado)
  }

  if (navUser) {
    navUser.classList.toggle('hidden', !autenticado)
  }

  if (autenticado && usuario) {
    if (navUserName) {
      navUserName.textContent = usuario.nombre
    }
    if (navUserRol) {
      navUserRol.textContent = usuario.rol
      navUserRol.className = `badge ${admin ? 'badge-admin' : 'badge-cliente'}`
    }
  }

  if (btnLogout && !btnLogout.dataset.listenerAttached) {
    btnLogout.addEventListener('click', cerrarSesion)
    btnLogout.dataset.listenerAttached = 'true'
  }
}

function mostrarAlerta(contenedor, mensaje, tipo = 'error') {
  if (!contenedor) return
  contenedor.textContent = mensaje
  contenedor.className = `alert ${tipo === 'success' ? 'alert-success' : 'alert-error'}`
  contenedor.classList.remove('hidden')
}

function ocultarAlerta(contenedor) {
  if (!contenedor) return
  contenedor.textContent = ''
  contenedor.classList.add('hidden')
}

function setErrorCampo(input, errorEl, mensaje) {
  if (input) {
    input.classList.toggle('is-invalid', Boolean(mensaje))
  }
  if (errorEl) {
    errorEl.textContent = mensaje || ''
  }
}

function inicializarLogin() {
  const form = document.getElementById('form-login')
  if (!form) return

  if (redirigirSiAutenticado()) return

  const emailInput = document.getElementById('email')
  const passwordInput = document.getElementById('password')
  const errorEmail = document.getElementById('error-email')
  const errorPassword = document.getElementById('error-password')
  const alerta = document.getElementById('auth-alert')
  const btnSubmit = document.getElementById('btn-submit-login')

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    ocultarAlerta(alerta)
    setErrorCampo(emailInput, errorEmail, '')
    setErrorCampo(passwordInput, errorPassword, '')

    const email = emailInput.value.trim()
    const password = passwordInput.value
    let valido = true

    if (!email) {
      setErrorCampo(emailInput, errorEmail, 'El correo electrónico es obligatorio.')
      valido = false
    } else if (!EMAIL_REGEX.test(email)) {
      setErrorCampo(emailInput, errorEmail, 'Ingresa un correo electrónico válido.')
      valido = false
    }

    if (!password) {
      setErrorCampo(passwordInput, errorPassword, 'Ingresa tu contraseña.')
      valido = false
    }

    if (!valido) return

    btnSubmit.disabled = true
    btnSubmit.textContent = 'Ingresando...'

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })

      guardarSesion(data.token, data.usuario)
      window.location.href = 'index.html'
    } catch (error) {
      mostrarAlerta(alerta, error.message || 'No se pudo iniciar sesión.')
    } finally {
      btnSubmit.disabled = false
      btnSubmit.textContent = 'Iniciar sesión'
    }
  })
}

function inicializarRegistro() {
  const form = document.getElementById('form-registro')
  if (!form) return

  if (redirigirSiAutenticado()) return

  const nombreInput = document.getElementById('nombre')
  const emailInput = document.getElementById('email')
  const passwordInput = document.getElementById('password')
  const confirmarInput = document.getElementById('confirmar-password')
  const errorNombre = document.getElementById('error-nombre')
  const errorEmail = document.getElementById('error-email')
  const errorPassword = document.getElementById('error-password')
  const errorConfirmar = document.getElementById('error-confirmar')
  const alerta = document.getElementById('auth-alert')
  const btnSubmit = document.getElementById('btn-submit-registro')

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    ocultarAlerta(alerta)
    setErrorCampo(nombreInput, errorNombre, '')
    setErrorCampo(emailInput, errorEmail, '')
    setErrorCampo(passwordInput, errorPassword, '')
    setErrorCampo(confirmarInput, errorConfirmar, '')

    const nombre = nombreInput.value.trim()
    const email = emailInput.value.trim()
    const password = passwordInput.value
    const confirmar = confirmarInput.value
    let valido = true

    if (!nombre) {
      setErrorCampo(nombreInput, errorNombre, 'El nombre es obligatorio.')
      valido = false
    } else if (nombre.length < 2) {
      setErrorCampo(nombreInput, errorNombre, 'El nombre debe tener al menos 2 caracteres.')
      valido = false
    }

    if (!email) {
      setErrorCampo(emailInput, errorEmail, 'El correo electrónico es obligatorio.')
      valido = false
    } else if (!EMAIL_REGEX.test(email)) {
      setErrorCampo(emailInput, errorEmail, 'Ingresa un correo electrónico válido.')
      valido = false
    }

    if (!password) {
      setErrorCampo(passwordInput, errorPassword, 'La contraseña es obligatoria.')
      valido = false
    } else if (password.length < 6) {
      setErrorCampo(passwordInput, errorPassword, 'La contraseña debe tener al menos 6 caracteres.')
      valido = false
    }

    if (!confirmar) {
      setErrorCampo(confirmarInput, errorConfirmar, 'Confirma tu contraseña.')
      valido = false
    } else if (password !== confirmar) {
      setErrorCampo(confirmarInput, errorConfirmar, 'Las contraseñas no coinciden.')
      valido = false
    }

    if (!valido) return

    btnSubmit.disabled = true
    btnSubmit.textContent = 'Creando cuenta...'

    try {
      const data = await apiFetch('/auth/registro', {
        method: 'POST',
        body: JSON.stringify({ nombre, email, password })
      })

      guardarSesion(data.token, data.usuario)
      mostrarAlerta(alerta, 'Cuenta creada correctamente. Redirigiendo...', 'success')
      setTimeout(() => {
        window.location.href = 'index.html'
      }, 600)
    } catch (error) {
      mostrarAlerta(alerta, error.message || 'No se pudo completar el registro.')
      btnSubmit.disabled = false
      btnSubmit.textContent = 'Crear cuenta'
    }
  })
}

document.addEventListener('DOMContentLoaded', () => {
  actualizarNavegacion()
  inicializarLogin()
  inicializarRegistro()
})
