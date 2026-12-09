function obtenerImagenDetalle(rutaImagen) {
  if (!rutaImagen) return ''
  if (rutaImagen.startsWith('http://') || rutaImagen.startsWith('https://')) {
    return rutaImagen
  }
  const rutaLimpia = rutaImagen.startsWith('/') ? rutaImagen.slice(1) : rutaImagen
  return `${API_URL}/${rutaLimpia}`
}

function formatearPrecioDetalle(precio) {
  return `RD$ ${Number(precio).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

function agregarDesdeDetalle(producto, cantidad) {
  let carrito = []
  try {
    carrito = JSON.parse(localStorage.getItem('carrito')) || []
  } catch {
    carrito = []
  }

  const alerta = document.getElementById('detalle-alerta')
  const indice = carrito.findIndex((item) => item.producto === producto._id || item._id === producto._id)

  if (indice !== -1) {
    const nuevaCantidad = carrito[indice].cantidad + cantidad
    if (nuevaCantidad > producto.stock) {
      mostrarAlerta(alerta, `No puedes agregar más de ${producto.stock} unidades disponibles.`, 'error')
      return
    }
    carrito[indice].cantidad = nuevaCantidad
  } else {
    carrito.push({
      producto: producto._id,
      _id: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      stock: producto.stock,
      cantidad
    })
  }

  localStorage.setItem('carrito', JSON.stringify(carrito))
  mostrarAlerta(alerta, `Se agregaron ${cantidad} unidad(es) de "${producto.nombre}" al carrito.`, 'success')
}

async function cargarDetalleProducto() {
  const contenedor = document.getElementById('detalle-contenedor')
  const params = new URLSearchParams(window.location.search)
  const id = params.get('id')

  if (!id) {
    contenedor.className = 'empty-state'
    contenedor.innerHTML = '<p>No se especificó ningún producto. <a href="index.html">Volver al catálogo</a></p>'
    return
  }

  try {
    const producto = await apiFetch(`/productos/${id}`)
    const sinStock = producto.stock <= 0

    contenedor.className = 'detalle-card'
    contenedor.innerHTML = `
      <div class="detalle-img-box">
        <img
          src="${obtenerImagenDetalle(producto.imagen)}"
          alt="${producto.nombre}"
          class="detalle-img"
        >
      </div>
      <div class="detalle-info">
        <span class="producto-categoria">${producto.categoria}</span>
        <h1 class="page-title">${producto.nombre}</h1>
        <p class="producto-precio" style="font-size: 1.65rem;">${formatearPrecioDetalle(producto.precio)}</p>
        <p class="detalle-descripcion">${producto.descripcion}</p>
        <p class="producto-stock">
          <strong>Disponibilidad:</strong> ${sinStock ? 'Agotado' : `${producto.stock} unidades en stock`}
        </p>

        ${!sinStock ? `
          <div class="form-group" style="max-width: 140px; margin-top: 0.5rem;">
            <label for="cantidad-detalle" class="form-label">Cantidad</label>
            <input
              type="number"
              id="cantidad-detalle"
              class="form-control"
              value="1"
              min="1"
              max="${producto.stock}"
            >
          </div>
        ` : ''}

        <div class="producto-acciones" style="max-width: 340px;">
          <button
            type="button"
            id="btn-agregar-detalle"
            class="btn btn-primary"
            ${sinStock ? 'disabled' : ''}
          >
            ${sinStock ? 'Sin stock' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    `

    const btnAgregar = document.getElementById('btn-agregar-detalle')
    if (btnAgregar && !sinStock) {
      btnAgregar.addEventListener('click', () => {
        const inputCant = document.getElementById('cantidad-detalle')
        const cantidad = Math.max(1, Math.min(producto.stock, parseInt(inputCant.value, 10) || 1))
        inputCant.value = cantidad
        agregarDesdeDetalle(producto, cantidad)
      })
    }
  } catch (error) {
    contenedor.className = 'empty-state'
    contenedor.innerHTML = `<p>${error.message || 'No se pudo cargar el producto.'}</p>`
  }
}

document.addEventListener('DOMContentLoaded', cargarDetalleProducto)