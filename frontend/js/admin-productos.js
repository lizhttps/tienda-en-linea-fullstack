let listaProductosAdmin = []

function obtenerImagenAdmin(rutaImagen) {
  if (!rutaImagen) return ''
  if (rutaImagen.startsWith('http://') || rutaImagen.startsWith('https://')) {
    return rutaImagen
  }
  const rutaLimpia = rutaImagen.startsWith('/') ? rutaImagen.slice(1) : rutaImagen
  return `${API_URL}/${rutaLimpia}`
}

function formatearPrecioAdmin(precio) {
  return `RD$ ${Number(precio).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

function limpiarFormularioProducto() {
  const form = document.getElementById('form-producto')
  const idInput = document.getElementById('producto-id')
  const titulo = document.getElementById('form-producto-titulo')
  const btnGuardar = document.getElementById('btn-guardar-producto')
  const btnCancelar = document.getElementById('btn-cancelar-edicion')
  const ayudaImagen = document.getElementById('ayuda-imagen')

  if (form) form.reset()
  if (idInput) idInput.value = ''
  if (titulo) titulo.textContent = 'Nuevo producto'
  if (btnGuardar) btnGuardar.textContent = 'Crear producto'
  if (btnCancelar) btnCancelar.classList.add('hidden')
  if (ayudaImagen) ayudaImagen.textContent = ''
}

function cargarProductoEnFormulario(id) {
  const producto = listaProductosAdmin.find((p) => p._id === id)
  if (!producto) return

  document.getElementById('producto-id').value = producto._id
  document.getElementById('prod-nombre').value = producto.nombre
  document.getElementById('prod-descripcion').value = producto.descripcion
  document.getElementById('prod-precio').value = producto.precio
  document.getElementById('prod-categoria').value = producto.categoria
  document.getElementById('prod-stock').value = producto.stock
  document.getElementById('prod-imagen').value = ''

  document.getElementById('form-producto-titulo').textContent = 'Editar producto'
  document.getElementById('btn-guardar-producto').textContent = 'Guardar cambios'
  document.getElementById('btn-cancelar-edicion').classList.remove('hidden')
  document.getElementById('ayuda-imagen').textContent = 'Opcional al editar: selecciona una foto solo si deseas reemplazar la actual.'

  document.getElementById('form-producto').scrollIntoView({ behavior: 'smooth' })
}

async function eliminarProductoAdmin(id, nombre) {
  const confirmado = window.confirm(`¿Seguro que deseas eliminar el producto "${nombre}"?`)
  if (!confirmado) return

  const alerta = document.getElementById('admin-alerta')
  ocultarAlerta(alerta)

  try {
    const data = await apiFetch(`/productos/${id}`, {
      method: 'DELETE'
    })
    mostrarAlerta(alerta, data.mensaje || 'Producto eliminado.', 'success')
    if (document.getElementById('producto-id').value === id) {
      limpiarFormularioProducto()
    }
    await cargarTablaProductosAdmin()
  } catch (error) {
    mostrarAlerta(alerta, error.message || 'No se pudo eliminar el producto.', 'error')
  }
}

function renderizarTablaProductos(productos) {
  const tbody = document.getElementById('tabla-productos-body')
  if (!tbody) return

  if (!productos.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No hay productos registrados.</td></tr>'
    return
  }

  tbody.innerHTML = ''
  productos.forEach((producto) => {
    const tr = document.createElement('tr')
    tr.innerHTML = `
      <td>
        <img src="${obtenerImagenAdmin(producto.imagen)}" alt="${producto.nombre}" class="thumb-tabla">
      </td>
      <td><strong>${producto.nombre}</strong></td>
      <td>${producto.categoria}</td>
      <td>${formatearPrecioAdmin(producto.precio)}</td>
      <td>${producto.stock}</td>
      <td>
        <div class="tabla-acciones">
          <button type="button" class="btn btn-outline btn-sm btn-editar">Editar</button>
          <button type="button" class="btn btn-danger btn-sm btn-eliminar">Eliminar</button>
        </div>
      </td>
    `

    tr.querySelector('.btn-editar').addEventListener('click', () => cargarProductoEnFormulario(producto._id))
    tr.querySelector('.btn-eliminar').addEventListener('click', () => eliminarProductoAdmin(producto._id, producto.nombre))

    tbody.appendChild(tr)
  })
}

async function cargarTablaProductosAdmin() {
  const tbody = document.getElementById('tabla-productos-body')
  try {
    const productos = await apiFetch('/productos')
    listaProductosAdmin = productos
    renderizarTablaProductos(productos)
  } catch (error) {
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--danger);">${error.message || 'Error al cargar los productos.'}</td></tr>`
    }
  }
}

function inicializarFormularioAdmin() {
  const form = document.getElementById('form-producto')
  const btnCancelar = document.getElementById('btn-cancelar-edicion')
  if (!form) return

  if (btnCancelar) {
    btnCancelar.addEventListener('click', limpiarFormularioProducto)
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const alerta = document.getElementById('admin-alerta')
    ocultarAlerta(alerta)

    const id = document.getElementById('producto-id').value.trim()
    const esEdicion = Boolean(id)

    const nombre = document.getElementById('prod-nombre').value.trim()
    const descripcion = document.getElementById('prod-descripcion').value.trim()
    const precio = Number(document.getElementById('prod-precio').value)
    const categoria = document.getElementById('prod-categoria').value.trim()
    const stock = Number(document.getElementById('prod-stock').value)
    const archivoImagen = document.getElementById('prod-imagen').files[0]

    if (!nombre || !descripcion || !categoria) {
      mostrarAlerta(alerta, 'Completa nombre, descripción y categoría.', 'error')
      return
    }

    if (Number.isNaN(precio) || precio <= 0) {
      mostrarAlerta(alerta, 'El precio debe ser mayor que 0.', 'error')
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      mostrarAlerta(alerta, 'El stock debe ser un número entero mayor o igual a 0.', 'error')
      return
    }

    if (!esEdicion && !archivoImagen) {
      mostrarAlerta(alerta, 'Debes seleccionar una foto para el nuevo producto.', 'error')
      return
    }

    const formData = new FormData()
    formData.append('nombre', nombre)
    formData.append('descripcion', descripcion)
    formData.append('precio', String(precio))
    formData.append('categoria', categoria)
    formData.append('stock', String(stock))
    if (archivoImagen) {
      formData.append('imagen', archivoImagen)
    }

    const btnGuardar = document.getElementById('btn-guardar-producto')
    btnGuardar.disabled = true
    btnGuardar.textContent = esEdicion ? 'Guardando...' : 'Creando...'

    try {
      const endpoint = esEdicion ? `/productos/${id}` : '/productos'
      const method = esEdicion ? 'PUT' : 'POST'

      const data = await apiFetch(endpoint, {
        method,
        body: formData
      })

      mostrarAlerta(alerta, data.mensaje || 'Operación realizada con éxito.', 'success')
      limpiarFormularioProducto()
      await cargarTablaProductosAdmin()
    } catch (error) {
      mostrarAlerta(alerta, error.message || 'No se pudo guardar el producto.', 'error')
    } finally {
      btnGuardar.disabled = false
      btnGuardar.textContent = document.getElementById('producto-id').value ? 'Guardar cambios' : 'Crear producto'
    }
  })
}

document.addEventListener('DOMContentLoaded', () => {
  if (!requerirAdmin()) return
  inicializarFormularioAdmin()
  cargarTablaProductosAdmin()
})