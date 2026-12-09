function obtenerImagenProducto(rutaImagen) {
  if (!rutaImagen) return ''
  if (rutaImagen.startsWith('http://') || rutaImagen.startsWith('https://')) {
    return rutaImagen
  }
  const rutaLimpia = rutaImagen.startsWith('/') ? rutaImagen.slice(1) : rutaImagen
  return `${API_URL}/${rutaLimpia}`
}

function formatearPrecio(precio) {
  return `RD$ ${Number(precio).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

function agregarProductoAlCarrito(producto) {
  if (producto.stock <= 0) return

  let carrito = []
  try {
    carrito = JSON.parse(localStorage.getItem('carrito')) || []
  } catch {
    carrito = []
  }

  const indice = carrito.findIndex((item) => item.producto === producto._id || item._id === producto._id)

  if (indice !== -1) {
    if (carrito[indice].cantidad < producto.stock) {
      carrito[indice].cantidad += 1
    } else {
      mostrarNotificacionCatalogo(`Solo hay ${producto.stock} unidades disponibles de "${producto.nombre}".`, 'error')
      return
    }
  } else {
    carrito.push({
      producto: producto._id,
      _id: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      stock: producto.stock,
      cantidad: 1
    })
  }

  localStorage.setItem('carrito', JSON.stringify(carrito))
  mostrarNotificacionCatalogo(`"${producto.nombre}" agregado al carrito.`, 'success')
}

function mostrarNotificacionCatalogo(mensaje, tipo = 'success') {
  const alerta = document.getElementById('catalogo-alerta')
  if (!alerta) return
  mostrarAlerta(alerta, mensaje, tipo)
  clearTimeout(alerta._timer)
  alerta._timer = setTimeout(() => ocultarAlerta(alerta), 2600)
}

function crearTarjetaProducto(producto) {
  const sinStock = producto.stock <= 0
  const tarjeta = document.createElement('article')
  tarjeta.className = 'producto-card'

  tarjeta.innerHTML = `
    <a href="producto.html?id=${producto._id}" class="producto-img-wrap">
      <img
        src="${obtenerImagenProducto(producto.imagen)}"
        alt="${producto.nombre}"
        class="producto-img"
      >
    </a>
    <div class="producto-body">
      <span class="producto-categoria">${producto.categoria}</span>
      <h2 class="producto-titulo">
        <a href="producto.html?id=${producto._id}">${producto.nombre}</a>
      </h2>
      <p class="producto-precio">${formatearPrecio(producto.precio)}</p>
      <p class="producto-stock">${sinStock ? 'Agotado' : `Disponibles: ${producto.stock}`}</p>
      <div class="producto-acciones">
        <a href="producto.html?id=${producto._id}" class="btn btn-outline btn-sm">Ver detalle</a>
        <button
          type="button"
          class="btn btn-primary btn-sm btn-agregar-carrito"
          ${sinStock ? 'disabled' : ''}
        >
          ${sinStock ? 'Sin stock' : 'Agregar'}
        </button>
      </div>
    </div>
  `

  const btnAgregar = tarjeta.querySelector('.btn-agregar-carrito')
  if (btnAgregar && !sinStock) {
    btnAgregar.addEventListener('click', () => agregarProductoAlCarrito(producto))
  }

  return tarjeta
}

async function cargarCategorias() {
  const selectCategoria = document.getElementById('filtro-categoria')
  if (!selectCategoria) return

  try {
    const productos = await apiFetch('/productos')
    const categoriasUnicas = [...new Set(productos.map((p) => p.categoria).filter(Boolean))].sort()

    selectCategoria.innerHTML = '<option value="">Todas las categorías</option>'
    categoriasUnicas.forEach((cat) => {
      const option = document.createElement('option')
      option.value = cat
      option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1)
      selectCategoria.appendChild(option)
    })
  } catch {
    // Si falla, mantiene la opción por defecto
  }
}

async function cargarCatalogo() {
  const contenedor = document.getElementById('catalogo-contenedor')
  const inputBuscar = document.getElementById('input-buscar')
  const selectCategoria = document.getElementById('filtro-categoria')
  if (!contenedor) return

  const params = new URLSearchParams()
  const buscar = inputBuscar ? inputBuscar.value.trim() : ''
  const categoria = selectCategoria ? selectCategoria.value : ''

  if (buscar) params.append('buscar', buscar)
  if (categoria) params.append('categoria', categoria)

  const query = params.toString() ? `?${params.toString()}` : ''

  try {
    const productos = await apiFetch(`/productos${query}`)

    if (!productos.length) {
      contenedor.className = 'empty-state'
      contenedor.innerHTML = '<p>No se encontraron productos con esos criterios.</p>'
      return
    }

    contenedor.className = 'grid'
    contenedor.innerHTML = ''
    productos.forEach((producto) => {
      contenedor.appendChild(crearTarjetaProducto(producto))
    })
  } catch (error) {
    contenedor.className = 'empty-state'
    contenedor.innerHTML = `<p>${error.message || 'Error al cargar el catálogo.'}</p>`
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const inputBuscar = document.getElementById('input-buscar')
  const selectCategoria = document.getElementById('filtro-categoria')
  const btnLimpiar = document.getElementById('btn-limpiar-filtros')

  if (inputBuscar) {
    let debounceTimer
    inputBuscar.addEventListener('input', () => {
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(cargarCatalogo, 250)
    })
  }

  if (selectCategoria) {
    selectCategoria.addEventListener('change', cargarCatalogo)
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener('click', () => {
      if (inputBuscar) inputBuscar.value = ''
      if (selectCategoria) selectCategoria.value = ''
      cargarCatalogo()
    })
  }

  cargarCategorias()
  cargarCatalogo()
})