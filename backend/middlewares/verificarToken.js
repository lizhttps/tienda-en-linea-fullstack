const jwt = require('jsonwebtoken')

/**
 * Verifica que la petición incluya un token JWT válido en el header Authorization.
 * Si falta o es inválido, responde con 401.
 */
const verificarToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        mensaje: 'Acceso denegado. Token no proporcionado.'
      })
    }

    const token = authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        mensaje: 'Acceso denegado. Formato de token inválido.'
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Exponer tanto id como _id para compatibilidad con controladores del equipo
    req.usuario = {
      id: decoded.id,
      _id: decoded.id,
      nombre: decoded.nombre,
      email: decoded.email,
      rol: decoded.rol
    }

    next()
  } catch (error) {
    return res.status(401).json({
      mensaje: 'Token inválido o expirado. Inicia sesión nuevamente.'
    })
  }
}

module.exports = verificarToken
