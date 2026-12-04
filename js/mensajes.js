// Mensajes de exito y de error que se muestran en la zona "zona-mensajes" de cada pagina
const Mensajes = {

    // Crea el mensaje, lo agrega a la pantalla y lo retira solo pasados unos segundos
    mostrar(texto, tipo) {
        const zona = document.getElementById('zona-mensajes');

        if (zona == null) {
            return;
        }

        const caja = document.createElement('div');
        caja.className = 'mensaje mensaje-' + tipo;

        // Los errores se anuncian de inmediato a los lectores de pantalla
        if (tipo == 'error') {
            caja.setAttribute('role', 'alert');
        } else {
            caja.setAttribute('role', 'status');
        }

        const contenido = document.createElement('span');
        contenido.textContent = texto;

        const cerrar = document.createElement('button');
        cerrar.type = 'button';
        cerrar.className = 'mensaje-cerrar';
        cerrar.textContent = '×';
        cerrar.setAttribute('aria-label', 'Cerrar mensaje');
        cerrar.addEventListener('click', function () {
            caja.remove();
        });

        caja.appendChild(contenido);
        caja.appendChild(cerrar);
        zona.appendChild(caja);

        // Los errores duran un poco mas para que alcancen a leerse
        let duracion = 5000;

        if (tipo == 'error') {
            duracion = 9000;
        }

        setTimeout(function () {
            caja.remove();
        }, duracion);
    },


    // Atajo para los mensajes de exito
    exito(texto) {
        this.mostrar(texto, 'exito');
    },


    // Atajo para los mensajes de error
    error(texto) {
        this.mostrar(texto, 'error');
    }
};
