const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')

const verificarToken = require('../middlewares/verificarToken')
const verificarRol = require('../middlewares/verificarRol')
const {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productoController')

const router = express.Router()

const carpetaUploads = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(carpetaUploads)) {
  fs.mkdirSync(carpetaUploads, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, carpetaUploads)
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    const nombreUnico = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`
    cb(null, nombreUnico)
  }
})

const fileFilter = (req, file, cb) => {
  const tiposPermitidos = /jpeg|jpg|png|webp|gif/
  const extValida = tiposPermitidos.test(path.extname(file.originalname).toLowerCase())
  const mimeValido = tiposPermitidos.test(file.mimetype)

  if (extValida && mimeValido) {
    cb(null, true)
  } else {
    cb(new Error('Solo se permiten imágenes (jpg, jpeg, png, webp, gif).'))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
})

const manejarSubida = (req, res, next) => {
  upload.single('imagen')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ mensaje: err.message || 'Error al subir la imagen.' })
    }
    next()
  })
}

// Rutas públicas
router.get('/', listarProductos)
router.get('/:id', obtenerProducto)

// Rutas protegidas (solo admin)
router.post('/', verificarToken, verificarRol('admin'), manejarSubida, crearProducto)
router.put('/:id', verificarToken, verificarRol('admin'), manejarSubida, actualizarProducto)
router.delete('/:id', verificarToken, verificarRol('admin'), eliminarProducto)

module.exports = router