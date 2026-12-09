const mongoose = require('mongoose')
const fs = require('fs')
const path = require('path')
const Producto = require('../models/Producto')

const borrarArchivoImagen = (rutaImagen) => {
  if (!rutaImagen || !rutaImagen.startsWith('uploads/')) return
  const rutaCompleta = path.join(__dirname, '..', rutaImagen)
  if (fs.existsSync(rutaCompleta)) {
    fs.unlink(rutaCompleta, () => {})
  }
}

const listarProductos = async (req, res) => {
  try {
    const { buscar, categoria } = req.query
    const filtro = {}

    if (buscar && buscar.trim() !== '') {
      filtro.nombre = { $regex: buscar.trim(), $options: 'i' }
    }

    if (categoria && categoria.trim() !== '' && categoria.trim().toLowerCase() !== 'todas') {
      filtro.categoria = categoria.trim().toLowerCase()
    }

    const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 })
    return res.status(200).json(productos)
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al obtener los productos.' })
  }
}

const obtenerProducto = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de producto no válido.' })
    }

    const producto = await Producto.findById(id)
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado.' })
    }

    return res.status(200).json(producto)
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al obtener el producto.' })
  }
}

const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, categoria, stock } = req.body

    if (!nombre || !descripcion || precio === undefined || !categoria || stock === undefined) {
      if (req.file) borrarArchivoImagen(`uploads/${req.file.filename}`)
      return res.status(400).json({ mensaje: 'Todos los campos del producto son obligatorios.' })
    }

    if (!req.file) {
      return res.status(400).json({ mensaje: 'La foto del producto es obligatoria.' })
    }

    const precioNumero = Number(precio)
    const stockNumero = Number(stock)

    if (Number.isNaN(precioNumero) || precioNumero <= 0) {
      borrarArchivoImagen(`uploads/${req.file.filename}`)
      return res.status(400).json({ mensaje: 'El precio debe ser un número mayor que 0.' })
    }

    if (!Number.isInteger(stockNumero) || stockNumero < 0) {
      borrarArchivoImagen(`uploads/${req.file.filename}`)
      return res.status(400).json({ mensaje: 'El stock debe ser un número entero mayor o igual a 0.' })
    }

    const nuevoProducto = await Producto.create({
      nombre: String(nombre).trim(),
      descripcion: String(descripcion).trim(),
      precio: precioNumero,
      categoria: String(categoria).trim().toLowerCase(),
      stock: stockNumero,
      imagen: `uploads/${req.file.filename}`
    })

    return res.status(201).json({
      mensaje: 'Producto creado correctamente.',
      producto: nuevoProducto
    })
  } catch (error) {
    if (req.file) borrarArchivoImagen(`uploads/${req.file.filename}`)
    return res.status(500).json({ mensaje: 'Error al crear el producto.' })
  }
}

const actualizarProducto = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      if (req.file) borrarArchivoImagen(`uploads/${req.file.filename}`)
      return res.status(400).json({ mensaje: 'ID de producto no válido.' })
    }

    const producto = await Producto.findById(id)
    if (!producto) {
      if (req.file) borrarArchivoImagen(`uploads/${req.file.filename}`)
      return res.status(404).json({ mensaje: 'Producto no encontrado.' })
    }

    const { nombre, descripcion, precio, categoria, stock } = req.body

    if (nombre !== undefined && String(nombre).trim() !== '') {
      producto.nombre = String(nombre).trim()
    }

    if (descripcion !== undefined && String(descripcion).trim() !== '') {
      producto.descripcion = String(descripcion).trim()
    }

    if (categoria !== undefined && String(categoria).trim() !== '') {
      producto.categoria = String(categoria).trim().toLowerCase()
    }

    if (precio !== undefined && precio !== '') {
      const precioNumero = Number(precio)
      if (Number.isNaN(precioNumero) || precioNumero <= 0) {
        if (req.file) borrarArchivoImagen(`uploads/${req.file.filename}`)
        return res.status(400).json({ mensaje: 'El precio debe ser mayor que 0.' })
      }
      producto.precio = precioNumero
    }

    if (stock !== undefined && stock !== '') {
      const stockNumero = Number(stock)
      if (!Number.isInteger(stockNumero) || stockNumero < 0) {
        if (req.file) borrarArchivoImagen(`uploads/${req.file.filename}`)
        return res.status(400).json({ mensaje: 'El stock debe ser un entero mayor o igual a 0.' })
      }
      producto.stock = stockNumero
    }

    if (req.file) {
      const imagenAnterior = producto.imagen
      producto.imagen = `uploads/${req.file.filename}`
      borrarArchivoImagen(imagenAnterior)
    }

    await producto.save()

    return res.status(200).json({
      mensaje: 'Producto actualizado correctamente.',
      producto
    })
  } catch (error) {
    if (req.file) borrarArchivoImagen(`uploads/${req.file.filename}`)
    return res.status(500).json({ mensaje: 'Error al actualizar el producto.' })
  }
}

const eliminarProducto = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de producto no válido.' })
    }

    const producto = await Producto.findByIdAndDelete(id)
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado.' })
    }

    borrarArchivoImagen(producto.imagen)

    return res.status(200).json({ mensaje: 'Producto eliminado correctamente.' })
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al eliminar el producto.' })
  }
}

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
}