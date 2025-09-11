// js/menu.js
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar carrito si no existe
    if (!localStorage.getItem('carrito')) {
        localStorage.setItem('carrito', JSON.stringify([]));
    }
    
    // Actualizar contador del carrito
    actualizarContadorCarrito();
    
    // Agregar event listeners a los botones "Agregar"
    const botonesAgregar = document.querySelectorAll('.btn-accent');
    botonesAgregar.forEach(boton => {
        boton.addEventListener('click', function(e) {
            e.preventDefault();
            const card = this.closest('.card');
            const nombre = card.querySelector('.card-title').textContent;
            const precioTexto = card.querySelector('.fw-bold').textContent;
            const precio = parseFloat(precioTexto.replace('$', ''));
            const imagen = card.querySelector('.dish-img').src;
            
            agregarAlCarrito(nombre, precio, imagen);
            
            // Mostrar notificación
            mostrarNotificacion(`${nombre} agregado al carrito`);
        });
    });
    
    // Filtrado por categorías
    const botonesCategorias = document.querySelectorAll('#catTabs .nav-link');
    botonesCategorias.forEach(boton => {
        boton.addEventListener('click', function() {
            const categoria = this.getAttribute('data-category');
            filtrarPlatillos(categoria);
            
            // Actualizar estado activo de los botones
            botonesCategorias.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Filtrar automáticamente al cargar según la categoría activa
    const categoriaInicial = document.querySelector('#catTabs .nav-link.active');
    if (categoriaInicial) {
        const categoria = categoriaInicial.getAttribute('data-category');
        filtrarPlatillos(categoria);
    } 

});

function agregarAlCarrito(nombre, precio, imagen) {
    const carrito = JSON.parse(localStorage.getItem('carrito'));
    
    // Verificar si el producto ya está en el carrito
    const productoExistente = carrito.find(item => item.nombre === nombre);
    
    if (productoExistente) {
        productoExistente.cantidad += 1;
        productoExistente.subtotal = productoExistente.precio * productoExistente.cantidad;
    } else {
        carrito.push({
            nombre: nombre,
            precio: precio,
            imagen: imagen,
            cantidad: 1,
            subtotal: precio
        });
    }
    
    localStorage.setItem('carrito', JSON.stringify(carrito));
    actualizarContadorCarrito();
}

function actualizarContadorCarrito() {
    const carrito = JSON.parse(localStorage.getItem('carrito'));
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    
    // Crear o actualizar el contador en el navbar
    let contador = document.querySelector('.contador-carrito');
    if (!contador) {
        const linkCarrito = document.querySelector('a[href="carrito.html"]');
        contador = document.createElement('span');
        contador.className = 'contador-carrito badge bg-danger rounded-pill';
        linkCarrito.appendChild(contador);
    }
    
    if (totalItems > 0) {
        contador.textContent = totalItems;
        contador.style.display = 'inline-block';
    } else {
        contador.style.display = 'none';
    }
}

function filtrarPlatillos(categoria) {
    const platillos = document.querySelectorAll('.dish');
    
    platillos.forEach(platillo => {
        if (categoria === 'todos' || platillo.getAttribute('data-category') === categoria) {
            platillo.style.display = 'block';
        } else {
            platillo.style.display = 'none';
        }
    });
}

function mostrarNotificacion(mensaje) {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.className = 'alert alert-success position-fixed top-0 end-0 m-3';
    notificacion.style.zIndex = '1050';
    notificacion.style.transition = 'opacity 0.5s';
    notificacion.textContent = mensaje;
    
    document.body.appendChild(notificacion);
    
    // Eliminar después de 3 segundos
    setTimeout(() => {
        notificacion.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(notificacion);
        }, 500);
    }, 3000);
}