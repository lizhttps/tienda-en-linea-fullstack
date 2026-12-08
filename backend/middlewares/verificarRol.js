/**
 * Middleware de autorización por rol.
 * Acepta uno o varios roles como argumentos o como arreglo:
 *   verificarRol('admin')
 *   verificarRol('admin', 'cliente')
 *   verificarRol(['admin'])
 */
const verificarRol = (...rolesPermitidos) => {
  const roles = rolesPermitidos.flat()

  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        mensaje: 'Usuario no autenticado.'
      })
    }

    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: 'Acceso prohibido. No tienes permisos para realizar esta acción.'
      })
    }

    next()
  }
}

module.exports = verificarRol
