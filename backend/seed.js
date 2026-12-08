require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Usuario = require('./models/Usuario')
// TODO (Persona 2): importar modelo Producto -> const Producto = require('./models/Producto')
// TODO (Persona 3): importar modelo Pedido -> const Pedido = require('./models/Pedido')

// TODO (Persona 2): definir aquí el arreglo de al menos 6 productos (mínimo 2 categorías) con su imagen

const sembrar = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('Falta la variable de entorno MONGODB_URI en el archivo .env')
    }

    await mongoose.connect(process.env.MONGODB_URI)

    // Borrar datos anteriores para evitar duplicados al ejecutar el seed varias veces
    await Usuario.deleteMany({})
    // TODO (Persona 2): await Producto.deleteMany({})
    // TODO (Persona 3): await Pedido.deleteMany({})

    // Usuarios de prueba (Persona 1)
    const passwordAdmin = await bcrypt.hash('admin123', 10)
    const passwordCliente = await bcrypt.hash('cliente123', 10)

    await Usuario.create([
      {
        nombre: 'Administrador',
        email: 'admin@tienda.com',
        password: passwordAdmin,
        rol: 'admin'
      },
      {
        nombre: 'Cliente Demo',
        email: 'cliente@tienda.com',
        password: passwordCliente,
        rol: 'cliente'
      }
    ])

    // TODO (Persona 2): await Producto.insertMany(productos)

    console.log('Datos de prueba (usuarios admin y cliente) creados correctamente')
  } catch (error) {
    console.error('Error al sembrar los datos:', error.message)
  } finally {
    await mongoose.disconnect()
  }
}

sembrar()
