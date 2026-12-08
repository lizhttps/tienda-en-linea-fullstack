const mongoose = require('mongoose')

const usuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria']
  },
  rol: {
    type: String,
    enum: ['cliente', 'admin'],
    default: 'cliente'
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  }
})

// Nunca devolver el hash de la contraseña al serializar a JSON
usuarioSchema.methods.toJSON = function () {
  const usuario = this.toObject()
  delete usuario.password
  delete usuario.__v
  return usuario
}

module.exports = mongoose.model('Usuario', usuarioSchema)