document.addEventListener('DOMContentLoaded', function () {
    const formulario = document.getElementById('formReservas');
    const btnGuardar = document.getElementById('btnGuardar');
    const fechaInput = document.getElementById('fecha');
    const horaInput = document.getElementById('hora');
    const personasInput = document.getElementById('personas');
    const nombreInput = document.getElementById('nombre');
    const telefonoInput = document.getElementById('telefono');
    const emailInput = document.getElementById('email');

    // === HORARIO (misma lógica que carrito.js): 12:00 - 22:00 ===
    const horaMinima = '12:00';
    const horaMaxima = '22:00';
    if (horaInput) {
        horaInput.min = horaMinima;   // evita problemas de locale
        horaInput.max = horaMaxima;   // 22:00 inclusive
        horaInput.step = 'any';       // evita error de step si el HTML tenía 15 min
    }

    // === Validaciones de campos ===

    // Nombre: solo letras y espacios (con acentos)
    nombreInput.addEventListener('input', function () {
        const regex = /^[A-Za-zÁáÉéÍíÓóÚúÑñ\s]+$/;
        let valor = this.value.replace(/[^A-Za-zÁáÉéÍíÓóÚúÑñ\s]/g, '');
        this.value = valor;

        if (valor && !regex.test(valor)) {
            this.setCustomValidity("El nombre solo puede contener letras y espacios.");
        } else if (valor.length < 2) {
            this.setCustomValidity("El nombre debe tener al menos 2 caracteres.");
        } else {
            this.setCustomValidity("");
        }
    });

    nombreInput.addEventListener('keypress', function (e) {
        const ok = /[A-Za-zÁáÉéÍíÓóÚúÑñ\s]/.test(e.key) || ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight'].includes(e.key);
        if (!ok) e.preventDefault();
    });

    // Teléfono: aceptar 10–15 dígitos (internacional)
    telefonoInput.addEventListener('input', function () {
        let valor = this.value.replace(/\D/g, '');
        this.value = valor;

        if (valor && valor.length < 10) {
            this.setCustomValidity("El teléfono debe tener al menos 10 dígitos.");
        } else if (valor && valor.length > 15) {
            this.setCustomValidity("El teléfono no puede tener más de 15 dígitos.");
        } else {
            this.setCustomValidity("");
        }
    });

    telefonoInput.addEventListener('keypress', function (e) {
        const ok = /[0-9]/.test(e.key) || ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight'].includes(e.key);
        if (!ok) e.preventDefault();
    });

    // Email
    emailInput.addEventListener('input', function () {
        const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        const valor = this.value.trim();
        this.setCustomValidity(valor && !regex.test(valor) ? "Por favor, ingresa un correo válido (ejemplo: usuario@dominio.com)." : "");
    });

    // Hora: misma lógica que carrito.js (comparar Date contra [12:00, 22:00])
    horaInput.addEventListener('input', function () {
        const valor = this.value;
        if (!valor) return;

        const [h, m] = valor.split(':');
        const elegida = new Date();
        elegida.setHours(parseInt(h, 10), parseInt(m, 10), 0, 0);

        if (elegida < horaMinima || elegida > horaMaxima) {
            this.setCustomValidity("Selecciona una hora entre 12:00 y 22:00.");
        } else {
            this.setCustomValidity("");
        }
    });

    // Fecha mínima: hoy
    const hoy = new Date();
    const fechaMinima = hoy.toISOString().split('T')[0];
    fechaInput.min = fechaMinima;

    // Fecha máxima: +3 meses
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    const fechaMaxima = maxDate.toISOString().split('T')[0];
    fechaInput.max = fechaMaxima;

    // Valor por defecto de fecha: hoy
    fechaInput.value = fechaMinima;

    // Hora por defecto: próxima ranura de 15 min dentro del rango (permitiendo 22:00 exacto)
    const ahora = new Date();
    let horaDefecto = 12;
    let minutoDefecto = 0;

    if (ahora.getHours() >= 12 && ahora.getHours() <= 22) {
        horaDefecto = ahora.getHours();
        minutoDefecto = Math.ceil(ahora.getMinutes() / 15) * 15;
        if (minutoDefecto >= 60) {
            horaDefecto++;
            minutoDefecto = 0;
        }
        if (horaDefecto > 22 || (horaDefecto === 22 && minutoDefecto > 0)) {
            horaDefecto = 12;
            minutoDefecto = 0;
        }
    }

    horaInput.value = `${horaDefecto.toString().padStart(2, '0')}:${minutoDefecto.toString().padStart(2, '0')}`;

    // Personas 1..6
    personasInput.addEventListener('change', function () {
        if (this.value < 1) this.value = 1;
        if (this.value > 6) this.value = 6;
    });

    // Guardar
    btnGuardar.addEventListener('click', function (e) {
        e.preventDefault();

        if (!formulario.checkValidity()) {
            e.stopPropagation();
            formulario.classList.add('was-validated');
            return;
        }

        if (!validarFechaYHora()) return;
        if (!validarCamposPersonalizados()) return;

        const formData = new FormData(formulario);
        const reserva = {
            nombre: formData.get('nombre').trim(),
            email: formData.get('email').trim().toLowerCase(),
            telefono: formData.get('telefono').trim(),
            personas: parseInt(formData.get('personas'), 10),
            fecha: formData.get('fecha'),
            hora: formData.get('hora'),
            zona: formData.get('zona'),
            fechaCreacion: new Date().toLocaleString('es-MX', {
                year: 'numeric', month: 'long', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            })
        };

        const reservas = JSON.parse(localStorage.getItem('reservas')) || [];
        reserva.id = Date.now();
        reservas.push(reserva);
        localStorage.setItem('reservas', JSON.stringify(reservas));

        exportarReservasTXT(reserva);

        const modalBody = document.querySelector('#confirmModal .modal-body');
        modalBody.innerHTML = `
            <div class="reserva-confirmada">
                <h4 class="text-success mb-3"><i class="bi bi-check-circle-fill"></i> Reserva confirmada</h4>
                <div class="detalles-reserva">
                    <p><strong>Nombre:</strong> ${reserva.nombre}</p>
                    <p><strong>Fecha:</strong> ${formatearFecha(reserva.fecha)}</p>
                    <p><strong>Hora:</strong> ${reserva.hora}</p>
                    <p><strong>Personas:</strong> ${reserva.personas}</p>
                    <p><strong>Zona:</strong> ${formatearZona(reserva.zona)}</p>
                    <p><strong>Teléfono:</strong> ${reserva.telefono || 'No proporcionado'}</p>
                </div>
                <div class="alert alert-info mt-3">
                    <i class="bi bi-info-circle"></i> Te hemos enviado un correo de confirmación a <strong>${reserva.email}</strong>
                </div>
            </div>
        `;

        const confirmModal = new bootstrap.Modal(document.getElementById('confirmModal'));
        confirmModal.show();

        const confirmModalElement = document.getElementById('confirmModal');
        confirmModalElement.addEventListener('hidden.bs.modal', () => {
            formulario.reset();
            formulario.classList.remove('was-validated');
            fechaInput.value = fechaMinima;
            horaInput.value = `${horaDefecto.toString().padStart(2, '0')}:${minutoDefecto.toString().padStart(2, '0')}`;
        });
    });

    // === Funciones auxiliares ===

    // Tiempo futuro y hora dentro de [12:00, 22:00] (idéntico criterio que el input)
    function validarFechaYHora() {
        const fechaSeleccionada = new Date(fechaInput.value);
        const horaStr = horaInput.value;

        if (!fechaSeleccionada || !horaStr) {
            mostrarError('Por favor, selecciona fecha y hora para la reserva.');
            return false;
        }

        const [h, m] = horaStr.split(':');
        fechaSeleccionada.setHours(parseInt(h, 10), parseInt(m, 10), 0, 0);

        // 1) No permitir pasado
        const ahora = new Date();
        if (fechaSeleccionada <= ahora) {
            mostrarError('La fecha y hora de la reserva deben ser posteriores al momento actual.');
            return false;
        }


        // 2) Dentro del rango permitido (comparación en minutos)
        const toMin = v => { const [hh, mm] = v.split(':').map(n => parseInt(n, 10)); return hh * 60 + mm; };
        const mins = toMin(horaStr);
        const minOK = toMin(horaMinima);
        const maxOK = toMin(horaMaxima);
        if (mins < minOK || mins > maxOK) {
            mostrarError('El restaurante está abierto de 12:00 PM a 10:00 PM. Selecciona una hora dentro de este horario.');
            return false;
        }
        return true;
    }

    function validarCamposPersonalizados() {
        const nombre = nombreInput.value.trim();
        const telefono = telefonoInput.value.trim();
        const email = emailInput.value.trim();
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;

        if (nombre.length < 2) {
            mostrarError('El nombre debe tener al menos 2 caracteres.');
            nombreInput.focus();
            return false;
        }
        if (telefono.length < 10 || telefono.length > 15) {
            mostrarError('El teléfono debe tener entre 10 y 15 dígitos.');
            telefonoInput.focus();
            return false;
        }
        if (!emailRegex.test(email)) {
            mostrarError('Por favor, ingresa un correo electrónico válido.');
            emailInput.focus();
            return false;
        }
        return true;
    }

    function mostrarError(mensaje) {
        let errorContainer = document.getElementById('errorContainer');
        if (!errorContainer) {
            errorContainer = document.createElement('div');
            errorContainer.id = 'errorContainer';
            errorContainer.className = 'alert alert-danger';
            formulario.parentNode.insertBefore(errorContainer, formulario);
        }
        errorContainer.innerHTML = `<i class="bi bi-exclamation-triangle-fill"></i> ${mensaje}`;
        errorContainer.style.display = 'block';
        errorContainer.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
            if (errorContainer) errorContainer.style.display = 'none';
        }, 7000);
    }

    function formatearFecha(fechaStr) {
        const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(fechaStr).toLocaleDateString('es-MX', opciones);
    }

    function formatearZona(zona) {
        const zonas = { 'interior': 'Interior', 'terraza': 'Terraza', 'barra': 'Barra' };
        return zonas[zona] || zona;
    }

    function exportarReservasTXT(reserva) {
        let contenido = `RESERVA CONFIRMADA\n\n`;
        contenido += `ID: ${reserva.id}\n`;
        contenido += `Fecha de creación: ${reserva.fechaCreacion}\n\n`;
        contenido += `Nombre: ${reserva.nombre}\n`;
        contenido += `Email: ${reserva.email}\n`;
        contenido += `Teléfono: ${reserva.telefono || 'No proporcionado'}\n`;
        contenido += `Personas: ${reserva.personas}\n`;
        contenido += `Fecha de reserva: ${formatearFecha(reserva.fecha)}\n`;
        contenido += `Hora: ${reserva.hora}\n`;
        contenido += `Zona: ${formatearZona(reserva.zona)}\n`;

        const blob = new Blob([contenido], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = `reserva_${reserva.id}.txt`;
        document.body.appendChild(enlace);
        enlace.click();
        document.body.removeChild(enlace);
        URL.revokeObjectURL(url);
    }


    /// Limpiar errores al escribir
    formulario.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', function() {
            this.classList.remove('is-invalid');
            const errorContainer = document.getElementById('errorContainer');
            if (errorContainer) errorContainer.style.display = 'none';
        });
    });
});