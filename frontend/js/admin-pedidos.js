(() => {
  const ESTADOS = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado']

  const cuerpoTabla = document.getElementById('tabla-pedidos-body')
  const alerta = document.getElementById('pedidos-alerta')

  const escaparHtml = (texto) =>
    String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

  const formatearMonto = (valor) =>
    `RD$ ${Number(valor).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const formatearFecha = (fecha) =>
    new Date(fecha).toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' })

  const mostrarMensaje = (mensaje, tipo = 'error') => {
    mostrarAlerta(alerta, mensaje, tipo)
    clearTimeout(alerta._timer)
    alerta._timer = setTimeout(() => ocultarAlerta(alerta), 3000)
  }

  const dibujarPedidos = (pedidos) => {
    if (pedidos.length === 0) {
      cuerpoTabla.innerHTML =
        '<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">Todavía no hay pedidos.</td></tr>'
      return
    }

    cuerpoTabla.innerHTML = pedidos
      .map((pedido) => {
        const cliente = pedido.usuario
        const cancelado = pedido.estado === 'cancelado'
        return `
        <tr data-id="${escaparHtml(pedido._id)}" data-estado="${escaparHtml(pedido.estado)}">
          <td>#${escaparHtml(String(pedido._id).slice(-6).toUpperCase())}<br><small>${formatearFecha(pedido.fecha)}</small></td>
          <td class="pedido-admin-cliente">
            ${cliente ? escaparHtml(cliente.nombre) : '<em>Usuario eliminado</em>'}
            ${cliente ? `<small>${escaparHtml(cliente.email)}</small>` : ''}
          </td>
          <td>
            <ul class="pedido-admin-productos">
              ${pedido.items.map((item) => `<li>${escaparHtml(item.nombre)} &times; ${Number(item.cantidad)}</li>`).join('')}
            </ul>
          </td>
          <td>${formatearMonto(pedido.total)}</td>
          <td><span class="estado estado-${escaparHtml(pedido.estado)}">${escaparHtml(pedido.estado)}</span></td>
          <td>
            <select class="select-estado" aria-label="Cambiar estado del pedido" ${cancelado ? 'disabled' : ''}>
              ${ESTADOS.map(
                (estado) => `<option value="${estado}" ${estado === pedido.estado ? 'selected' : ''}>${estado}</option>`
              ).join('')}
            </select>
          </td>
        </tr>`
      })
      .join('')
  }

  const cargarPedidos = async () => {
    try {
      const pedidos = await apiFetch('/pedidos')
      dibujarPedidos(pedidos)
    } catch (error) {
      cuerpoTabla.innerHTML =
        '<tr><td colspan="6" style="text-align: center; color: var(--danger);">No se pudieron cargar los pedidos.</td></tr>'
      mostrarMensaje(error.message || 'Error al cargar los pedidos.')
    }
  }

  cuerpoTabla.addEventListener('change', async (evento) => {
    if (!evento.target.classList.contains('select-estado')) return

    const fila = evento.target.closest('tr')
    const id = fila.dataset.id
    const estadoNuevo = evento.target.value
    const estadoAnterior = fila.dataset.estado

    if (estadoNuevo === 'cancelado' && !confirm('Al cancelar el pedido el stock vuelve al inventario y no se podrá reactivar. ¿Continuar?')) {
      evento.target.value = estadoAnterior
      return
    }

    evento.target.disabled = true
    try {
      await apiFetch(`/pedidos/${id}/estado`, {
        method: 'PUT',
        body: JSON.stringify({ estado: estadoNuevo })
      })
      mostrarMensaje('Estado del pedido actualizado.', 'success')
    } catch (error) {
      mostrarMensaje(error.message || 'No se pudo actualizar el estado.')
    }
    // Se recarga la tabla para reflejar el estado real guardado en el servidor
    await cargarPedidos()
  })

  document.addEventListener('DOMContentLoaded', () => {
    // La redirección por falta de sesión o de rol admin la hace admin-productos.js
    if (!estaAutenticado() || !esAdmin()) return
    cargarPedidos()
  })
})()
