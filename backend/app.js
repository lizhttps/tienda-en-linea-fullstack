require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const path = require('path')

const app = express()

// Middlewares generales
app.use(cors())
app.use(express.json())

// Fotos de productos (las usa la Persona 2 con multer)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Ruta de prueba para saber que el servidor funciona
app.get('/', (req, res) => {
  res.json({ mensaje: 'API de la tienda funcionando' })
})

// Rutas (descomenta cada una cuando su archivo este listo)
app.use('/auth', require('./routes/authRoutes'))
// app.use('/productos', require('./routes/productoRoutes'))   // Persona 2
// app.use('/pedidos', require('./routes/pedidoRoutes'))       // Persona 3

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

// Manejo centralizado de errores (ej. JSON malformado o errores internos)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ mensaje: 'El cuerpo de la petición no es un JSON válido' })
  }
  console.error('Error inesperado:', err.message)
  return res.status(err.status || 500).json({
    mensaje: err.message || 'Error interno del servidor'
  })
})

// Conexion a MongoDB y arranque del servidor
const PORT = process.env.PORT || 3000

const iniciar = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('Falta la variable de entorno MONGODB_URI en el archivo .env')
    }
    if (!process.env.JWT_SECRET) {
      throw new Error('Falta la variable de entorno JWT_SECRET en el archivo .env')
    }

    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Conectado a MongoDB')
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error.message)
    process.exit(1)
  }
}

iniciar()