require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Usuario = require('./models/Usuario')
const Producto = require('./models/Producto')
// TODO (Persona 3): importar modelo Pedido -> const Pedido = require('./models/Pedido')

const productos = [
  {
    nombre: 'Mouse inalámbrico ergonómico',
    descripcion: 'Mouse óptico inalámbrico con 6 botones programables y sensor de alta precisión.',
    precio: 850,
    categoria: 'accesorios',
    stock: 20,
    imagen: 'uploads/mouse.jpg'
  },
  {
    nombre: 'Teclado mecánico RGB',
    descripcion: 'Teclado mecánico compacto con switches táctiles, retroiluminación RGB y cable desmontable.',
    precio: 2450,
    categoria: 'accesorios',
    stock: 15,
    imagen: 'uploads/teclado.jpg'
  },
  {
    nombre: 'Audífonos gamer inalámbricos',
    descripcion: 'Auriculares circumaurales con micrófono con cancelación de ruido y sonido envolvente.',
    precio: 3200,
    categoria: 'audio',
    stock: 12,
    imagen: 'uploads/audifonos.jpg'
  },
  {
    nombre: 'Monitor IPS 24 pulgadas 144Hz',
    descripcion: 'Monitor Full HD de 24 pulgadas con panel IPS, tasa de refresco de 144Hz y 1ms.',
    precio: 9800,
    categoria: 'monitores',
    stock: 8,
    imagen: 'uploads/monitor.jpg'
  },
  {
    nombre: 'Cámara web Full HD 1080p',
    descripcion: 'Webcam 1080p a 30fps con micrófono estéreo integrado y clip universal para monitor.',
    precio: 1650,
    categoria: 'accesorios',
    stock: 18,
    imagen: 'uploads/webcam.jpg'
  },
  {
    nombre: 'Laptop ultrabook 14 pulgadas',
    descripcion: 'Portátil ligera con procesador Ryzen 5, 16GB de RAM DDR4 y unidad SSD NVMe de 512GB.',
    precio: 34500,
    categoria: 'computadoras',
    stock: 5,
    imagen: 'uploads/laptop.jpg'
  }
]

const sembrar = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('Falta la variable de entorno MONGODB_URI en el archivo .env')
    }

    await mongoose.connect(process.env.MONGODB_URI)

    // Borrar datos anteriores para evitar duplicados al ejecutar el seed varias veces
    await Usuario.deleteMany({})
    await Producto.deleteMany({})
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

    await Producto.insertMany(productos)

    console.log('Datos de prueba (usuarios admin/cliente y 6 productos) creados correctamente')
  } catch (error) {
    console.error('Error al sembrar los datos:', error.message)
  } finally {
    await mongoose.disconnect()
  }
}

sembrar()