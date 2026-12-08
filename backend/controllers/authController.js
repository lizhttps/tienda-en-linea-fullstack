const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const generarToken = (usuario) => {
  return jwt.sign(
    {
      id: usuario._id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  )
}

const formatearUsuario = (usuario) => ({
  id: usuario._id,
  nombre: usuario.nombre,
  email: usuario.email,
  rol: usuario.rol,
  fechaRegistro: usuario.fechaRegistro
})

// POST /auth/registro (Público - siempre registra con rol "cliente")
const registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body

    if (!nombre || !email || !password) {
      return res.status(400).json({
        mensaje: 'Todos los campos (nombre, email y contraseña) son obligatorios.'
      })
    }

    const nombreLimpio = String(nombre).trim()
    const emailLimpio = String(email).trim().toLowerCase()
    const passwordTexto = String(password)

    if (nombreLimpio.length < 2) {
      return res.status(400).json({
        mensaje: 'El nombre debe tener al menos 2 caracteres.'
      })
    }

    if (!EMAIL_REGEX.test(emailLimpio)) {
      return res.status(400).json({
        mensaje: 'Ingresa un correo electrónico válido.'
      })
    }

    if (passwordTexto.length < 6) {
      return res.status(400).json({
        mensaje: 'La contraseña debe tener al menos 6 caracteres.'
      })
    }

    const existeUsuario = await Usuario.findOne({ email: emailLimpio })
    if (existeUsuario) {
      return res.status(409).json({
        mensaje: 'El correo electrónico ya está registrado.'
      })
    }

    const passwordHash = await bcrypt.hash(passwordTexto, 10)

    const nuevoUsuario = await Usuario.create({
      nombre: nombreLimpio,
      email: emailLimpio,
      password: passwordHash,
      rol: 'cliente'
    })

    const token = generarToken(nuevoUsuario)

    return res.status(201).json({
      mensaje: 'Usuario registrado correctamente.',
      token,
      usuario: formatearUsuario(nuevoUsuario)
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: 'El correo electrónico ya está registrado.'
      })
    }
    return res.status(500).json({
      mensaje: 'Error interno al registrar el usuario.'
    })
  }
}

// POST /auth/login (Público)
const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        mensaje: 'Debes ingresar tu correo electrónico y contraseña.'
      })
    }

    const emailLimpio = String(email).trim().toLowerCase()
    const usuario = await Usuario.findOne({ email: emailLimpio })

    if (!usuario) {
      return res.status(401).json({
        mensaje: 'Correo o contraseña incorrectos.'
      })
    }

    const passwordValida = await bcrypt.compare(String(password), usuario.password)
    if (!passwordValida) {
      return res.status(401).json({
        mensaje: 'Correo o contraseña incorrectos.'
      })
    }

    const token = generarToken(usuario)

    return res.status(200).json({
      mensaje: 'Inicio de sesión exitoso.',
      token,
      usuario: formatearUsuario(usuario)
    })
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error interno al iniciar sesión.'
    })
  }
}

// GET /auth/perfil (Protegido - valida sesión actual)
const obtenerPerfil = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.id).select('-password')
    if (!usuario) {
      return res.status(404).json({
        mensaje: 'Usuario no encontrado.'
      })
    }
    return res.status(200).json({
      usuario: formatearUsuario(usuario)
    })
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error interno al obtener el perfil.'
    })
  }
}

module.exports = {
  registro,
  login,
  obtenerPerfil
}
