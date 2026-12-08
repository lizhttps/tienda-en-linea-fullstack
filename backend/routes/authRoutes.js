const express = require('express')
const router = express.Router()
const { registro, login, obtenerPerfil } = require('../controllers/authController')
const verificarToken = require('../middlewares/verificarToken')

router.post('/registro', registro)
router.post('/login', login)
router.get('/perfil', verificarToken, obtenerPerfil)

module.exports = router
