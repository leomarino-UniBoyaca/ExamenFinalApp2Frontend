// Ayudas para los formularios: marcan y limpian los errores de cada campo
// Cada campo debe estar dentro de un elemento con clase "campo" y su control debe tener el mismo id y name
const Formularios = {

    // Quita todos los errores marcados (se llama antes de validar de nuevo)
    limpiarErrores(formulario) {
        const contenedores = formulario.querySelectorAll('.campo-error');

        for (let i = 0; i < contenedores.length; i++) {
            contenedores[i].classList.remove('campo-error');
        }

        const controles = formulario.querySelectorAll('[aria-invalid]');

        for (let i = 0; i < controles.length; i++) {
            controles[i].removeAttribute('aria-invalid');
            controles[i].removeAttribute('aria-describedby');
        }

        const textos = formulario.querySelectorAll('.texto-error');

        for (let i = 0; i < textos.length; i++) {
            textos[i].remove();
        }
    },


    // Marca un campo con error y escribe el mensaje debajo, devuelve false si el campo no existe
    mostrarError(formulario, nombre, mensaje) {
        const control = formulario.querySelector('[name="' + nombre + '"]');

        if (control == null) {
            return false;
        }

        const contenedor = control.closest('.campo');

        if (contenedor != null) {
            contenedor.classList.add('campo-error');
        }

        // El mensaje se crea solo la primera vez, despues se reutiliza
        let texto = document.getElementById('error-' + nombre);

        if (texto == null) {
            texto = document.createElement('p');
            texto.className = 'texto-error';
            texto.id = 'error-' + nombre;

            if (contenedor != null) {
                contenedor.appendChild(texto);
            } else {
                control.after(texto);
            }
        }

        texto.textContent = mensaje;

        control.setAttribute('aria-invalid', 'true');
        control.setAttribute('aria-describedby', texto.id);

        return true;
    },


    // Marca varios campos a la vez con un objeto como { campo: 'mensaje' }, igual al que devuelven los microservicios
    // Devuelve los mensajes de los campos que no existen en el formulario, para mostrarlos de otra forma
    mostrarErrores(formulario, errores) {
        const sinCampo = [];

        for (const nombre in errores) {
            if (!this.mostrarError(formulario, nombre, errores[nombre])) {
                sinCampo.push(errores[nombre]);
            }
        }

        return sinCampo;
    },


    // Lleva el cursor al primer campo con error
    enfocarPrimerError(formulario) {
        const control = formulario.querySelector('[aria-invalid="true"]');

        if (control != null) {
            control.focus();
        }
    },


    // Indica si el objeto de errores tiene al menos un campo
    hayErrores(errores) {
        for (const nombre in errores) {
            return true;
        }

        return false;
    }
};
