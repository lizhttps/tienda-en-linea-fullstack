const mongoose = require('mongoose')
const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')

const redondear = (numero) => Math.round(numero * 100) / 100

// Devuelve el stock a los productos (se usa al cancelar un pedido o al hacer rollback)
const devolverStock = async (items) => {
  await Promise.all(
    items.map((item) =>
      Producto.updateOne({ _id: item.producto }, { $inc: { stock: item.cantidad } })
    )
  )
}

// POST /pedidos (solo cliente)
// Body: { items: [{ producto: "<id>", cantidad: 2 }, ...] }
// El precio NUNCA se toma del cliente: el total se recalcula con los precios de la BD.
const crearPedido = async (req, res) => {
  const descontados = []

  try {
    const { items } = req.body

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El pedido debe incluir al menos un producto.' })
    }

    // Validar cada ítem y juntar los repetidos (mismo producto dos veces)
    const cantidades = new Map()
    for (const item of items) {
      const idProducto = String(item?.producto ?? item?._id ?? '')
      const cantidad = Number(item?.cantidad)

      if (!mongoose.Types.ObjectId.isValid(idProducto)) {
        return res.status(400).json({ mensaje: 'Uno de los productos del pedido no es válido.' })
      }
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'La cantidad de cada producto debe ser un número entero mayor que 0.' })
      }

      cantidades.set(idProducto, (cantidades.get(idProducto) || 0) + cantidad)
    }

    // Traer los productos reales de la base de datos
    const ids = [...cantidades.keys()]
    const productos = await Producto.find({ _id: { $in: ids } })
    const porId = new Map(productos.map((p) => [String(p._id), p]))

    for (const id of ids) {
      if (!porId.has(id)) {
        return res.status(400).json({ mensaje: 'Uno de los productos del pedido ya no existe.' })
      }
    }

    // Descontar stock de forma atómica: solo descuenta si todavía alcanza.
    // Si alguno falla, se devuelve el stock de los anteriores y se responde 400.
    const itemsPedido = []
    let total = 0

    for (const id of ids) {
      const producto = porId.get(id)
      const cantidad = cantidades.get(id)

      const actualizado = await Producto.findOneAndUpdate(
        { _id: id, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } },
        { new: true }
      )

      if (!actualizado) {
        await devolverStock(descontados)
        const disponible = await Producto.findById(id).select('stock')
        const stockActual = disponible ? disponible.stock : 0
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${producto.nombre}". Disponible: ${stockActual}, solicitado: ${cantidad}.`
        })
      }

      descontados.push({ producto: producto._id, cantidad })
      itemsPedido.push({
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad
      })
      total += producto.precio * cantidad
    }

    const pedido = await Pedido.create({
      usuario: req.usuario.id,
      items: itemsPedido,
      total: redondear(total)
    })

    return res.status(201).json({
      mensaje: 'Pedido realizado correctamente.',
      pedido
    })
  } catch (error) {
    // Si algo falló después de descontar stock, se devuelve
    if (descontados.length > 0) {
      try {
        await devolverStock(descontados)
      } catch (errorRollback) {
        console.error('No se pudo devolver el stock:', errorRollback.message)
      }
    }
    console.error('Error al crear el pedido:', error.message)
    return res.status(500).json({ mensaje: 'Error al crear el pedido.' })
  }
}

// GET /pedidos/mis-pedidos (solo cliente: únicamente sus pedidos)
const misPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 })
    return res.status(200).json(pedidos)
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al obtener tus pedidos.' })
  }
}

// GET /pedidos (solo admin: todos los pedidos con datos del cliente)
const listarPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 })
    return res.status(200).json(pedidos)
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al obtener los pedidos.' })
  }
}

// PUT /pedidos/:id/estado (solo admin)
// Body: { estado: "enviado" }
const actualizarEstado = async (req, res) => {
  try {
    const { id } = req.params
    const { estado } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de pedido no válido.' })
    }

    if (!Pedido.ESTADOS.includes(estado)) {
      return res.status(400).json({
        mensaje: `Estado no válido. Estados permitidos: ${Pedido.ESTADOS.join(', ')}.`
      })
    }

    const pedido = await Pedido.findById(id)
    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado.' })
    }

    if (pedido.estado === 'cancelado' && estado !== 'cancelado') {
      return res.status(400).json({
        mensaje: 'Un pedido cancelado no se puede reactivar (su stock ya fue devuelto).'
      })
    }

    // Al cancelar, el stock vuelve al inventario
    if (estado === 'cancelado' && pedido.estado !== 'cancelado') {
      await devolverStock(pedido.items)
    }

    pedido.estado = estado
    await pedido.save()
    await pedido.populate('usuario', 'nombre email')

    return res.status(200).json({
      mensaje: 'Estado del pedido actualizado.',
      pedido
    })
  } catch (error) {
    console.error('Error al actualizar el pedido:', error.message)
    return res.status(500).json({ mensaje: 'Error al actualizar el estado del pedido.' })
  }
}

module.exports = {
  crearPedido,
  misPedidos,
  listarPedidos,
  actualizarEstado
}
