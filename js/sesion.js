// Manejo de la sesion en el navegador: el token y el usuario se guardan en localStorage
const Sesion = {

    // Guarda el token y los datos del usuario que devolvio ms-auth al iniciar sesion
    guardar(token, usuario) {
        const datos = { token: token, usuario: usuario };

        localStorage.setItem(CONFIG.CLAVE_SESION, JSON.stringify(datos));
    },


    // Lee lo guardado, devuelve null si no hay nada o si el contenido esta danado
    leer() {
        const texto = localStorage.getItem(CONFIG.CLAVE_SESION);

        if (texto == null) {
            return null;
        }

        try {
            const datos = JSON.parse(texto);

            if (datos != null && datos.token) {
                return datos;
            }
        } catch (error) {
            // Contenido danado: se trata como si no hubiera sesion
        }

        return null;
    },


    // Devuelve solo el token (js/api.js lo agrega a cada peticion)
    obtenerToken() {
        const datos = this.leer();

        if (datos == null) {
            return null;
        }

        return datos.token;
    },


    // Devuelve solo los datos del usuario (nombre, usuario, rol)
    obtenerUsuario() {
        const datos = this.leer();

        if (datos == null) {
            return null;
        }

        return datos.usuario;
    },


    // Indica si hay una sesion guardada en este navegador
    existe() {
        return this.obtenerToken() != null;
    },


    // Borra la sesion local (el cierre en el servidor lo hace ms-auth con /logout)
    cerrar() {
        localStorage.removeItem(CONFIG.CLAVE_SESION);
    }
};
