(() => {
  const contenedor = document.getElementById('pedidos-contenedor')
  const alerta = document.getElementById('pedidos-alerta')

  const escaparHtml = (texto) =>
    String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

  const formatearMonto = (valor) =>
    `RD$ ${Number(valor).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const formatearFecha = (fecha) =>
    new Date(fecha).toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' })

  const dibujarPedidos = (pedidos) => {
    if (pedidos.length === 0) {
      contenedor.className = 'empty-state'
      contenedor.innerHTML = `
        <p>Todavía no has realizado ningún pedido.</p>
        <p style="margin-top: 1rem;"><a href="index.html" class="btn btn-primary">Ir al catálogo</a></p>`
      return
    }

    contenedor.className = 'pedidos-lista'
    contenedor.innerHTML = pedidos
      .map(
        (pedido) => `
        <article class="card">
          <div class="pedido-cabecera">
            <div>
              <div class="pedido-fecha">${formatearFecha(pedido.fecha)}</div>
              <div class="pedido-codigo">Pedido #${escaparHtml(String(pedido._id).slice(-6).toUpperCase())}</div>
            </div>
            <span class="estado estado-${escaparHtml(pedido.estado)}">${escaparHtml(pedido.estado)}</span>
          </div>
          <ul class="pedido-items">
            ${pedido.items
              .map(
                (item) => `
              <li>
                <span>${escaparHtml(item.nombre)} &times; ${Number(item.cantidad)}</span>
                <span>${formatearMonto(item.precio * item.cantidad)}</span>
              </li>`
              )
              .join('')}
          </ul>
          <div class="pedido-total"><span>Total</span><span>${formatearMonto(pedido.total)}</span></div>
        </article>`
      )
      .join('')
  }

  const cargarPedidos = async () => {
    try {
      const pedidos = await apiFetch('/pedidos/mis-pedidos')
      dibujarPedidos(pedidos)
    } catch (error) {
      contenedor.className = 'empty-state'
      contenedor.innerHTML = '<p>No se pudieron cargar tus pedidos.</p>'
      mostrarAlerta(alerta, error.message || 'Error al cargar los pedidos.')
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!requerirSesion()) return
    if (esAdmin()) {
      window.location.href = 'admin.html'
      return
    }
    cargarPedidos()
  })
})()
