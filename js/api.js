// Cliente para consumir los microservicios con fetch (usa CONFIG y Sesion)
const Api = {

    // Peticion general: devuelve siempre un objeto con el JSON del servicio mas el codigo HTTP
    // Si algo falla (sin conexion, respuesta que no es JSON) arma un objeto con exito false y codigo 0
    async peticion(urlBase, ruta, metodo, cuerpo) {
        const opciones = { method: metodo, headers: {} };
        const token = Sesion.obtenerToken();

        // El token viaja en la cabecera Authorization, igual que lo espera TokenMiddleware
        if (token != null) {
            opciones.headers['Authorization'] = 'Bearer ' + token;
        }

        if (cuerpo != null) {
            opciones.headers['Content-Type'] = 'application/json';
            opciones.body = JSON.stringify(cuerpo);
        }

        let respuesta;

        try {
            respuesta = await fetch(urlBase + ruta, opciones);
        } catch (error) {
            return { exito: false, codigo: 0, mensaje: 'No se pudo conectar con el servicio (' + urlBase + ')' };
        }

        let datos = null;

        try {
            datos = await respuesta.json();
        } catch (error) {
            return { exito: false, codigo: respuesta.status, mensaje: 'La respuesta del servicio no tiene un formato válido' };
        }

        datos.codigo = respuesta.status;

        // Un 401 fuera del login significa que el token ya no sirve: se borra la sesion local
        if (respuesta.status == 401 && ruta != '/login') {
            Sesion.cerrar();
            datos.sesionVencida = true;
        }

        return datos;
    },


    // GET con filtros opcionales: los vacios no se envian (ejemplo: { estado: 'activo', area: '' })
    get(urlBase, ruta, filtros) {
        let consulta = '';

        if (filtros != null) {
            const parametros = new URLSearchParams();

            for (const clave in filtros) {
                if (filtros[clave] != null && filtros[clave] !== '') {
                    parametros.append(clave, filtros[clave]);
                }
            }

            if (parametros.toString() != '') {
                consulta = '?' + parametros.toString();
            }
        }

        return this.peticion(urlBase, ruta + consulta, 'GET', null);
    },


    // POST con cuerpo JSON (crear registros, login)
    post(urlBase, ruta, cuerpo) {
        return this.peticion(urlBase, ruta, 'POST', cuerpo);
    },


    // PUT con cuerpo JSON (editar registros)
    put(urlBase, ruta, cuerpo) {
        return this.peticion(urlBase, ruta, 'PUT', cuerpo);
    },


    // PATCH con cuerpo JSON (cambiar estado, finalizar)
    patch(urlBase, ruta, cuerpo) {
        return this.peticion(urlBase, ruta, 'PATCH', cuerpo);
    }
};
