const mongoose = require('mongoose')

const ESTADOS_PEDIDO = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado']

const itemPedidoSchema = new mongoose.Schema(
  {
    producto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Producto',
      required: true
    },
    // Se guarda una copia del nombre y del precio del momento de la compra,
    // así el historial no cambia si luego se edita o elimina el producto.
    nombre: {
      type: String,
      required: true
    },
    precio: {
      type: Number,
      required: true,
      min: [0, 'El precio no puede ser negativo']
    },
    cantidad: {
      type: Number,
      required: true,
      min: [1, 'La cantidad mínima es 1'],
      validate: {
        validator: Number.isInteger,
        message: 'La cantidad debe ser un número entero'
      }
    }
  },
  { _id: false }
)

const pedidoSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  items: {
    type: [itemPedidoSchema],
    validate: {
      validator: (items) => Array.isArray(items) && items.length > 0,
      message: 'El pedido debe tener al menos un producto'
    }
  },
  total: {
    type: Number,
    required: true,
    min: [0, 'El total no puede ser negativo']
  },
  estado: {
    type: String,
    enum: ESTADOS_PEDIDO,
    default: 'pendiente'
  },
  fecha: {
    type: Date,
    default: Date.now
  }
})

pedidoSchema.statics.ESTADOS = ESTADOS_PEDIDO

module.exports = mongoose.model('Pedido', pedidoSchema)
