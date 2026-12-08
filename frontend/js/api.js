const API_URL = 'http://localhost:3000'

/**
 * Cliente HTTP reutilizable.
 * Adjunta automáticamente el token JWT almacenado en localStorage en cada petición.
 */
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token')
  const headers = { ...(options.headers || {}) }

  // No forzar Content-Type cuando se envía FormData (ej. subida de fotos con multer)
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    })
  } catch (networkError) {
    const error = new Error('No se pudo conectar con el servidor. Verifica que el backend esté activo.')
    error.status = 0
    throw error
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    // Si una ruta protegida rechaza el token guardado, limpiar sesión expirada
    const esRutaPublicaAuth = endpoint.startsWith('/auth/login') || endpoint.startsWith('/auth/registro')
    if (response.status === 401 && token && !esRutaPublicaAuth) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = 'login.html'
    }

    const error = new Error(data.mensaje || `Error en la petición (${response.status})`)
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}
