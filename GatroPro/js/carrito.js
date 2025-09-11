// js/carrito.js
document.addEventListener('DOMContentLoaded', function() {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const tbody = document.getElementById('tbodyCarrito');
    const estadoVacio = document.getElementById('estadoVacio');
    const lblSubtotal = document.getElementById('lblSubtotal');
    const lblDescuento = document.getElementById('lblDescuento');
    const lblTotal = document.getElementById('lblTotal');
    const btnCupon = document.getElementById('btnCupon');
    const inputCupon = document.getElementById('inputCupon');
    const btnConfirmar = document.getElementById('btnConfirmar');
    const horaRecogida = document.getElementById('horaRecogida');
    
    // Configurar hora mínima y máxima
    const ahora = new Date();
    const horaMinima = new Date();
    horaMinima.setHours(12, 0, 0); // 12:00 PM
    const horaMaxima = new Date();
    horaMaxima.setHours(22, 0, 0); // 10:00 PM
    
    horaRecogida.min = horaMinima.toTimeString().substring(0, 5);
    horaRecogida.max = horaMaxima.toTimeString().substring(0, 5);
    
    // Mostrar u ocultar mensaje de carrito vacío
    if (carrito.length === 0) {
        estadoVacio.classList.remove('d-none');
        tbody.innerHTML = '';
        actualizarTotales(0); //Reinicia totales
    } else {
        renderizarCarrito();
    }
    
    //Asegurar que el contador se actualice al cargar
    actualizarContadorCarrito();

    // Event listener para aplicar cupón
    btnCupon.addEventListener('click', aplicarCupon);
    
    // Event listener para confirmar pedido
    btnConfirmar.addEventListener('click', confirmarPedido);
    
    function renderizarCarrito() {
        tbody.innerHTML = '';
        let subtotal = 0;
        
        carrito.forEach((item, index) => {
            const fila = document.createElement('tr');
            
            fila.innerHTML = `
                <td>
                    <div class="d-flex align-items-center">
                        <img src="${item.imagen}" alt="${item.nombre}" width="40" height="40" class="rounded me-2">
                        ${item.nombre}
                    </div>
                </td>
                <td class="text-center">
                    <input type="number" class="form-control form-control-sm cantidad-input" 
                           min="1" value="${item.cantidad}" data-index="${index}">
                </td>
                <td class="text-end">$${item.precio.toFixed(2)}</td>
                <td class="text-end">$${item.subtotal.toFixed(2)}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-danger btn-eliminar" data-index="${index}">Quitar</button>
                </td>
            `;
            
            tbody.appendChild(fila);
            subtotal += item.subtotal;
        });
        
        // Actualizar event listeners para inputs y botones
        document.querySelectorAll('.cantidad-input').forEach(input => {
            input.addEventListener('change', actualizarCantidad);
        });
        
        document.querySelectorAll('.btn-eliminar').forEach(btn => {
            btn.addEventListener('click', eliminarItem);
        });
        
        // Actualizar totales
        actualizarTotales(subtotal);
    }
    
    function actualizarCantidad(e) {
        const index = parseInt(e.target.getAttribute('data-index'));
        const nuevaCantidad = parseInt(e.target.value);
        
        if (nuevaCantidad < 1) {
            e.target.value = 1;
            return;
        }
        
        carrito[index].cantidad = nuevaCantidad;
        carrito[index].subtotal = carrito[index].precio * nuevaCantidad;
        
        localStorage.setItem('carrito', JSON.stringify(carrito));
        renderizarCarrito();
        actualizarContadorCarrito();
    }
    
    function eliminarItem(e) {
        const index = parseInt(e.target.getAttribute('data-index'));
        carrito.splice(index, 1);

        localStorage.setItem('carrito', JSON.stringify(carrito));

        if (carrito.length === 0) {
            estadoVacio.classList.remove('d-none');
            tbody.innerHTML = '';

            // ✅ Reiniciar totales y cupón
            actualizarTotales(0);
            inputCupon.value = '';
            localStorage.removeItem('cuponAplicado');
        } else {
            renderizarCarrito();
        }

        actualizarContadorCarrito();
    }
    
    function aplicarCupon() {
        const codigo = inputCupon.value.trim();
        
        if (codigo === 'DESCUENTO10') {
            localStorage.setItem('cuponAplicado', 'true');
            mostrarNotificacion('Cupón aplicado correctamente', 'success');
            renderizarCarrito();
        } else {
            localStorage.removeItem('cuponAplicado');
            inputCupon.value = ''; //Limpia el campo visualmente
            mostrarNotificacion('Código de cupón inválido', 'danger');
        }
    }
    
    function actualizarTotales(subtotal) {
        const cuponAplicado = localStorage.getItem('cuponAplicado') === 'true';
        let descuento = 0;
        
        if (cuponAplicado) {
            descuento = subtotal * 0.1; // 10% de descuento
            inputCupon.value = 'DESCUENTO10';
        }
        
        const total = subtotal - descuento;
        
        lblSubtotal.textContent = `$${subtotal.toFixed(2)}`;
        lblDescuento.textContent = `$${descuento.toFixed(2)}`;
        lblTotal.textContent = `$${total.toFixed(2)}`;
    }
    
    function confirmarPedido() {
        if (carrito.length === 0) {
            mostrarNotificacion('El carrito está vacío', 'danger');
            return;
        }
        
        if (!horaRecogida.value) {
            mostrarNotificacion('Selecciona una hora de recogida', 'danger');
            horaRecogida.focus();
            return;
        }
        
        // Validar hora dentro del rango permitido
        const horaSeleccionada = new Date();
        const [horas, minutos] = horaRecogida.value.split(':');
        horaSeleccionada.setHours(parseInt(horas), parseInt(minutos), 0);
        
        if (horaSeleccionada < horaMinima || horaSeleccionada > horaMaxima) {
            mostrarNotificacion('Selecciona una hora entre las 12:00 y 22:00', 'danger');
            return;
        }
        
        // Crear ticket
        const ticket = {
            fecha: new Date().toLocaleString(),
            items: carrito,
            horaRecogida: horaRecogida.value,
            subtotal: parseFloat(lblSubtotal.textContent.replace('$', '')),
            descuento: parseFloat(lblDescuento.textContent.replace('$', '')),
            total: parseFloat(lblTotal.textContent.replace('$', ''))
        };
        
        // Guardar ticket
        localStorage.setItem('ultimoTicket', JSON.stringify(ticket));

        // Exportar archivo .txt
        exportarOrdenTXT(ticket);
        
        // Limpiar carrito
        localStorage.removeItem('carrito');
        localStorage.removeItem('cuponAplicado');
        
        // Mostrar confirmación
        mostrarNotificacion('Pedido confirmado. Se ha generado tu ticket.', 'success');
        
        // Redirigir después de un breve delay
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }
    
    function mostrarNotificacion(mensaje, tipo) {
        // Crear elemento de notificación
        const notificacion = document.createElement('div');
        notificacion.className = `alert alert-${tipo} alert-dismissible fade show position-fixed top-0 end-0 m-3`;
        notificacion.style.zIndex = '1050';
        notificacion.innerHTML = `
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(notificacion);
        
        // Eliminar después de 5 segundos
        setTimeout(() => {
            if (document.body.contains(notificacion)) {
                document.body.removeChild(notificacion);
            }
        }, 5000);
    }
});

// Función global para actualizar contador (también usada en menu.js)
function actualizarContadorCarrito() {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    
    // Actualizar contador en todas las páginas
    const contadores = document.querySelectorAll('.contador-carrito');
    
    contadores.forEach(contador => {
        if (totalItems > 0) {
            contador.textContent = totalItems;
            contador.style.display = 'inline-block';
        } else {
            contador.textContent = ''; //Vaciar contenido
            contador.style.display = 'none';
        }
    });
}

// Función para exportar el ticket como archivo .txt
function exportarOrdenTXT(ticket) {
    let contenido = `🧾 PEDIDO CONFIRMADO\n\n`;
    contenido += `Fecha: ${ticket.fecha}\n`;
    contenido += `Hora de recogida: ${ticket.horaRecogida}\n\n`;
    contenido += `Productos:\n`;

    ticket.items.forEach((item, i) => {
        contenido += `#${i + 1} ${item.nombre} x${item.cantidad} - $${(item.precio * item.cantidad).toFixed(2)}\n`;
    });

    contenido += `\nSubtotal: $${ticket.subtotal.toFixed(2)}\n`;
    contenido += `Descuento: $${ticket.descuento.toFixed(2)}\n`;
    contenido += `Total: $${ticket.total.toFixed(2)}\n`;

    const blob = new Blob([contenido], { type: "text/plain" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = "orden.txt";
    enlace.click();
}
