const express = require('express')

const verificarToken = require('../middlewares/verificarToken')
const verificarRol = require('../middlewares/verificarRol')
const {
  crearPedido,
  misPedidos,
  listarPedidos,
  actualizarEstado
} = require('../controllers/pedidoController')

const router = express.Router()

// Cliente
router.post('/', verificarToken, verificarRol('cliente'), crearPedido)
router.get('/mis-pedidos', verificarToken, verificarRol('cliente'), misPedidos)

// Admin
router.get('/', verificarToken, verificarRol('admin'), listarPedidos)
router.put('/:id/estado', verificarToken, verificarRol('admin'), actualizarEstado)

module.exports = router
