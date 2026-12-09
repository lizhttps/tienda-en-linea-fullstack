(() => {
  const CLAVE_CARRITO = 'carrito'

  const alerta = document.getElementById('carrito-alerta')
  const contenedorVacio = document.getElementById('carrito-vacio')
  const contenedorContenido = document.getElementById('carrito-contenido')
  const cuerpoTabla = document.getElementById('carrito-body')
  const resumenUnidades = document.getElementById('resumen-unidades')
  const resumenTotal = document.getElementById('resumen-total')
  const btnPedido = document.getElementById('btn-realizar-pedido')
  const btnVaciar = document.getElementById('btn-vaciar')

  const escaparHtml = (texto) =>
    String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

  const formatearMonto = (valor) =>
    `RD$ ${Number(valor).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const rutaImagen = (ruta) => {
    if (!ruta) return ''
    if (ruta.startsWith('http://') || ruta.startsWith('https://')) return ruta
    return `${API_URL}/${ruta.startsWith('/') ? ruta.slice(1) : ruta}`
  }

  // ---------- Persistencia en localStorage ----------
  const leerCarrito = () => {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO))
      return Array.isArray(datos) ? datos : []
    } catch {
      return []
    }
  }

  const guardarCarrito = (carrito) => {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito))
  }

  const idDeItem = (item) => item.producto || item._id

  // ---------- Dibujar ----------
  const dibujarCarrito = () => {
    const carrito = leerCarrito()

    if (carrito.length === 0) {
      contenedorVacio.classList.remove('hidden')
      contenedorContenido.classList.add('hidden')
      return
    }

    contenedorVacio.classList.add('hidden')
    contenedorContenido.classList.remove('hidden')

    cuerpoTabla.innerHTML = carrito
      .map((item, indice) => {
        const subtotal = Number(item.precio) * Number(item.cantidad)
        const maximo = Number(item.stock) > 0 ? Number(item.stock) : ''
        const imagen = rutaImagen(item.imagen)
        return `
          <tr data-indice="${indice}">
            <td>
              <div class="carrito-producto">
                ${imagen ? `<img src="${escaparHtml(imagen)}" alt="" class="thumb-tabla">` : ''}
                <span class="carrito-nombre">${escaparHtml(item.nombre)}</span>
              </div>
            </td>
            <td>${formatearMonto(item.precio)}</td>
            <td>
              <input type="number" class="carrito-input-cantidad" min="1" ${maximo ? `max="${maximo}"` : ''}
                step="1" value="${Number(item.cantidad)}" aria-label="Cantidad de ${escaparHtml(item.nombre)}">
              ${maximo ? `<span class="carrito-stock-info">Máx. ${maximo}</span>` : ''}
            </td>
            <td>${formatearMonto(subtotal)}</td>
            <td><button type="button" class="btn btn-danger btn-sm btn-quitar">Quitar</button></td>
          </tr>`
      })
      .join('')

    actualizarResumen(carrito)
  }

  const actualizarResumen = (carrito) => {
    const unidades = carrito.reduce((suma, item) => suma + Number(item.cantidad), 0)
    const total = carrito.reduce((suma, item) => suma + Number(item.precio) * Number(item.cantidad), 0)
    resumenUnidades.textContent = unidades
    resumenTotal.textContent = formatearMonto(total)
  }

  const mostrarMensaje = (mensaje, tipo = 'error') => {
    mostrarAlerta(alerta, mensaje, tipo)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ---------- Eventos de la tabla ----------
  cuerpoTabla.addEventListener('change', (evento) => {
    if (!evento.target.classList.contains('carrito-input-cantidad')) return

    const fila = evento.target.closest('tr')
    const indice = Number(fila.dataset.indice)
    const carrito = leerCarrito()
    const item = carrito[indice]
    if (!item) return

    let cantidad = parseInt(evento.target.value, 10)
    const maximo = Number(item.stock)

    if (!Number.isInteger(cantidad) || cantidad < 1) cantidad = 1
    if (maximo > 0 && cantidad > maximo) {
      cantidad = maximo
      mostrarMensaje(`Solo hay ${maximo} unidades disponibles de "${item.nombre}".`)
    } else {
      ocultarAlerta(alerta)
    }

    item.cantidad = cantidad
    guardarCarrito(carrito)
    dibujarCarrito()
  })

  cuerpoTabla.addEventListener('click', (evento) => {
    if (!evento.target.classList.contains('btn-quitar')) return

    const indice = Number(evento.target.closest('tr').dataset.indice)
    const carrito = leerCarrito()
    carrito.splice(indice, 1)
    guardarCarrito(carrito)
    ocultarAlerta(alerta)
    dibujarCarrito()
  })

  btnVaciar.addEventListener('click', () => {
    if (!confirm('¿Vaciar todo el carrito?')) return
    guardarCarrito([])
    ocultarAlerta(alerta)
    dibujarCarrito()
  })

  // ---------- Realizar pedido ----------
  btnPedido.addEventListener('click', async () => {
    ocultarAlerta(alerta)
    const carrito = leerCarrito()

    if (carrito.length === 0) {
      mostrarMensaje('Tu carrito está vacío.')
      return
    }

    if (!estaAutenticado()) {
      window.location.href = 'login.html'
      return
    }

    if (esAdmin()) {
      mostrarMensaje('Los administradores no pueden realizar pedidos. Inicia sesión con una cuenta de cliente.')
      return
    }

    btnPedido.disabled = true
    btnPedido.textContent = 'Procesando...'

    try {
      // Solo se envían ids y cantidades: el servidor calcula el total con los precios de la BD
      await apiFetch('/pedidos', {
        method: 'POST',
        body: JSON.stringify({
          items: carrito.map((item) => ({ producto: idDeItem(item), cantidad: Number(item.cantidad) }))
        })
      })

      guardarCarrito([])
      mostrarMensaje('¡Pedido realizado con éxito! Te llevamos a tus pedidos...', 'success')
      contenedorContenido.classList.add('hidden')
      setTimeout(() => {
        window.location.href = 'mis-pedidos.html'
      }, 1500)
    } catch (error) {
      mostrarMensaje(error.message || 'No se pudo realizar el pedido.')
      btnPedido.disabled = false
      btnPedido.textContent = 'Realizar pedido'
    }
  })

  document.addEventListener('DOMContentLoaded', dibujarCarrito)
})()
