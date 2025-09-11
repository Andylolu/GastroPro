// js/app.js
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar carrito si no existe
    if (!localStorage.getItem('carrito')) {
        localStorage.setItem('carrito', JSON.stringify([]));
    }
    
    // Actualizar contador del carrito en todas las páginas
    actualizarContadorCarrito();
    
    // Agregar contador al navbar si no existe
    const linkCarrito = document.querySelector('a[href="carrito.html"]');
    if (linkCarrito && !linkCarrito.querySelector('.contador-carrito')) {
        const contador = document.createElement('span');
        contador.className = 'contador-carrito badge bg-danger rounded-pill ms-1';
        contador.style.display = 'none';
        linkCarrito.appendChild(contador);
        actualizarContadorCarrito();
    }
});

// Función global para actualizar contador
function actualizarContadorCarrito() {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    
    // Actualizar todos los contadores
    const contadores = document.querySelectorAll('.contador-carrito');
    
    contadores.forEach(contador => {
        if (totalItems > 0) {
            contador.textContent = totalItems;
            contador.style.display = 'inline-block';
        } else {
            contador.style.display = 'none';
        }
    });
}