document.addEventListener('DOMContentLoaded', function() {
    const formulario = document.getElementById('formContacto');
    const btnEnviar = document.getElementById('btnEnviar');
    const nombreInput = document.getElementById('c_nombre');
    const emailInput = document.getElementById('c_email');
    const mensajeInput = document.getElementById('c_mensaje');

    // MEJORADA: Validación del campo nombre (solo letras, espacios y acentos)
    nombreInput.addEventListener('input', function() {
        // Permitir solo letras, espacios y acentos
        const regex = /^[A-Za-zÁáÉéÍíÓóÚúÑñ\s]+$/;
        let valor = this.value;
        
        // Filtrar caracteres no permitidos en tiempo real
        valor = valor.replace(/[^A-Za-zÁáÉéÍíÓóÚúÑñ\s]/g, '');
        this.value = valor;
        
        if (valor && !regex.test(valor)) {
            this.setCustomValidity("El nombre solo puede contener letras y espacios.");
        } else if (valor.length < 2) {
            this.setCustomValidity("El nombre debe tener al menos 2 caracteres.");
        } else if (valor.length > 50) {
            this.setCustomValidity("El nombre no puede tener más de 50 caracteres.");
        } else {
            this.setCustomValidity("");
        }
    });

    // MEJORADA: Validación del correo electrónico
    emailInput.addEventListener('input', function() {
        const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        const valor = this.value.trim();
        
        if (valor && !regex.test(valor)) {
            this.setCustomValidity("Por favor, ingresa un correo válido (ejemplo: usuario@dominio.com).");
        } else if (valor.length > 100) {
            this.setCustomValidity("El correo no puede tener más de 100 caracteres.");
        } else {
            this.setCustomValidity("");
        }
    });

    // NUEVA: Validación del mensaje
    if (mensajeInput) {
        mensajeInput.addEventListener('input', function() {
            const valor = this.value.trim();
            
            if (valor.length < 10) {
                this.setCustomValidity("El mensaje debe tener al menos 10 caracteres.");
            } else if (valor.length > 500) {
                this.setCustomValidity("El mensaje no puede tener más de 500 caracteres.");
            } else {
                this.setCustomValidity("");
            }
        });
    }

    // NUEVA: Prevenir entrada de caracteres no válidos en tiempo real para el nombre
    nombreInput.addEventListener('keypress', function(e) {
        const regex = /[A-Za-zÁáÉéÍíÓóÚúÑñ\s]/;
        if (!regex.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'Tab') {
            e.preventDefault();
        }
    });

    // NUEVA: Limitar longitud máxima en tiempo real
    nombreInput.addEventListener('input', function() {
        if (this.value.length > 50) {
            this.value = this.value.substring(0, 50);
        }
    });

    emailInput.addEventListener('input', function() {
        if (this.value.length > 100) {
            this.value = this.value.substring(0, 100);
        }
    });

    if (mensajeInput) {
        mensajeInput.addEventListener('input', function() {
            if (this.value.length > 500) {
                this.value = this.value.substring(0, 500);
            }
        });
    }

    btnEnviar.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Validar formulario HTML5
        if (!formulario.checkValidity()) {
            e.stopPropagation();
            formulario.classList.add('was-validated');
            return;
        }
        
        // Validaciones personalizadas adicionales
        if (!validarCamposPersonalizados()) {
            return;
        }
        
        // Obtener datos del formulario
        const formData = new FormData(formulario);
        const datos = {
            id: Date.now(),
            nombre: formData.get('nombre').trim(),
            email: formData.get('email').trim().toLowerCase(),
            mensaje: formData.get('mensaje') ? formData.get('mensaje').trim() : '',
            fecha: new Date().toLocaleString('es-MX', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };
        
        // Guardar en localStorage (simulando envío)
        const contactos = JSON.parse(localStorage.getItem('contactos')) || [];
        contactos.push(datos);
        localStorage.setItem('contactos', JSON.stringify(contactos));
        
        // Exportar archivo .txt con el mensaje de contacto
        exportarContactoTXT(datos);
        
        // Mostrar alerta de éxito personalizada
        mostrarExito(datos);
        
        // Limpiar formulario
        formulario.reset();
        formulario.classList.remove('was-validated');
    });

    // NUEVA: Función para validaciones personalizadas adicionales
    function validarCamposPersonalizados() {
        const nombre = nombreInput.value.trim();
        const email = emailInput.value.trim();
        const mensaje = mensajeInput ? mensajeInput.value.trim() : '';
        
        // Validar nombre
        if (nombre.length < 2) {
            mostrarError('El nombre debe tener al menos 2 caracteres.');
            nombreInput.focus();
            return false;
        }
        
        if (nombre.length > 50) {
            mostrarError('El nombre no puede tener más de 50 caracteres.');
            nombreInput.focus();
            return false;
        }
        
        // Validar email
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        if (!emailRegex.test(email)) {
            mostrarError('Por favor, ingresa un correo electrónico válido.');
            emailInput.focus();
            return false;
        }
        
        if (email.length > 100) {
            mostrarError('El correo no puede tener más de 100 caracteres.');
            emailInput.focus();
            return false;
        }
        
        // Validar mensaje si existe
        if (mensajeInput && mensaje.length < 10) {
            mostrarError('El mensaje debe tener al menos 10 caracteres.');
            mensajeInput.focus();
            return false;
        }
        
        if (mensajeInput && mensaje.length > 500) {
            mostrarError('El mensaje no puede tener más de 500 caracteres.');
            mensajeInput.focus();
            return false;
        }
        
        return true;
    }
    
    // NUEVA: Función para mostrar errores
    function mostrarError(mensaje) {
        let errorContainer = document.getElementById('errorContainer');
        if (!errorContainer) {
            errorContainer = document.createElement('div');
            errorContainer.id = 'errorContainer';
            errorContainer.className = 'alert alert-danger';
            formulario.parentNode.insertBefore(errorContainer, formulario);
        }
        
        errorContainer.innerHTML = `
            <i class="bi bi-exclamation-triangle-fill"></i> ${mensaje}
        `;
        errorContainer.style.display = 'block';
        
        // Desplazarse al error
        errorContainer.scrollIntoView({ behavior: 'smooth' });
        
        // Ocultar el error después de 7 segundos
        setTimeout(() => {
            if (errorContainer) {
                errorContainer.style.display = 'none';
            }
        }, 7000);
    }

    // NUEVA: Función para mostrar éxito personalizado
    function mostrarExito(datos) {
        // Si existe el elemento de alerta de éxito original, usarlo
        const alertSuccess = document.getElementById('alertSuccess');
        if (alertSuccess) {
            alertSuccess.innerHTML = `
                <i class="bi bi-check-circle-fill"></i> 
                <strong>¡Mensaje enviado exitosamente!</strong><br>
                <small>Gracias ${datos.nombre}, hemos recibido tu mensaje y te contactaremos pronto.</small>
            `;
            alertSuccess.classList.remove('d-none');
            
            // Ocultar alerta después de 8 segundos
            setTimeout(() => {
                alertSuccess.classList.add('d-none');
            }, 8000);
        } else {
            // Crear alerta personalizada si no existe
            let successContainer = document.createElement('div');
            successContainer.className = 'alert alert-success';
            successContainer.innerHTML = `
                <i class="bi bi-check-circle-fill"></i> 
                <strong>¡Mensaje enviado exitosamente!</strong><br>
                <small>Gracias ${datos.nombre}, hemos recibido tu mensaje y te contactaremos pronto.</small>
            `;
            formulario.parentNode.insertBefore(successContainer, formulario);
            
            // Ocultar después de 8 segundos
            setTimeout(() => {
                if (successContainer.parentNode) {
                    successContainer.parentNode.removeChild(successContainer);
                }
            }, 8000);
        }
    }

    // NUEVA: Función para exportar contacto como archivo .txt
    function exportarContactoTXT(datos) {
        let contenido = `MENSAJE DE CONTACTO\n\n`;
        contenido += `ID: ${datos.id}\n`;
        contenido += `Fecha de envío: ${datos.fecha}\n\n`;
        contenido += `Nombre: ${datos.nombre}\n`;
        contenido += `Email: ${datos.email}\n`;
        contenido += `Mensaje:\n${datos.mensaje}\n`;

        const blob = new Blob([contenido], { type: "text/plain" });
        const enlace = document.createElement("a");
        enlace.href = URL.createObjectURL(blob);
        enlace.download = `contacto_${datos.id}.txt`;
        enlace.click();
    }
    
    // NUEVA: Limpiar errores cuando el usuario comience a escribir
    formulario.querySelectorAll('input, textarea, select').forEach(input => {
        input.addEventListener('input', function() {
            this.classList.remove('is-invalid');
            const errorContainer = document.getElementById('errorContainer');
            if (errorContainer) {
                errorContainer.style.display = 'none';
            }
        });
    });

    // NUEVA: Contador de caracteres para mensaje si existe
    if (mensajeInput) {
        const contadorContainer = document.createElement('small');
        contadorContainer.className = 'form-text text-muted';
        contadorContainer.id = 'contadorMensaje';
        mensajeInput.parentNode.appendChild(contadorContainer);

        mensajeInput.addEventListener('input', function() {
            const restantes = 500 - this.value.length;
            contadorContainer.textContent = `${this.value.length}/500 caracteres`;
            
            if (restantes < 50) {
                contadorContainer.className = 'form-text text-warning';
            } else if (restantes < 20) {
                contadorContainer.className = 'form-text text-danger';
            } else {
                contadorContainer.className = 'form-text text-muted';
            }
        });
        
        // Inicializar contador
        contadorContainer.textContent = '0/500 caracteres';
    }
});