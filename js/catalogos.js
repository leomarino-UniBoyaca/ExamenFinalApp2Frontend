// Estados y tipos de incapacidad (iguales a los ENUM de la base de datos) y ayudas para mostrarlos
const Catalogos = {

    ESTADOS: [
        { valor: 'registrada', texto: 'Registrada' },
        { valor: 'en_revision', texto: 'En revisión' },
        { valor: 'aprobada', texto: 'Aprobada' },
        { valor: 'rechazada', texto: 'Rechazada' },
        { valor: 'finalizada', texto: 'Finalizada' }
    ],

    TIPOS: [
        { valor: 'enfermedad_general', texto: 'Enfermedad general' },
        { valor: 'accidente_laboral', texto: 'Accidente laboral' },
        { valor: 'licencia_medica', texto: 'Licencia médica' },
        { valor: 'incapacidad_temporal', texto: 'Incapacidad temporal' }
    ],


    // Devuelve el texto legible de un estado (ejemplo: "en_revision" pasa a "En revisión")
    textoEstado(valor) {
        return this.buscarTexto(this.ESTADOS, valor);
    },


    // Devuelve el texto legible de un tipo
    textoTipo(valor) {
        return this.buscarTexto(this.TIPOS, valor);
    },


    // Busca el texto de un valor dentro de una lista, si no lo encuentra devuelve el mismo valor (se llama desde los dos anteriores)
    buscarTexto(lista, valor) {
        for (let i = 0; i < lista.length; i++) {
            if (lista[i].valor == valor) {
                return lista[i].texto;
            }
        }

        return valor;
    },


    // Crea la etiqueta visual de un estado (css/estados.css le da un aspecto distinto a cada uno)
    crearEtiquetaEstado(valor) {
        const etiqueta = document.createElement('span');
        etiqueta.className = 'estado estado-' + valor;
        etiqueta.textContent = this.textoEstado(valor);

        return etiqueta;
    },


    // Agrega las opciones de una lista a un select, con una opcion inicial vacia si se indica su texto
    llenarSelect(select, lista, textoInicial) {
        select.replaceChildren();

        if (textoInicial != null) {
            const inicial = document.createElement('option');
            inicial.value = '';
            inicial.textContent = textoInicial;
            select.appendChild(inicial);
        }

        for (let i = 0; i < lista.length; i++) {
            const opcion = document.createElement('option');
            opcion.value = lista[i].valor;
            opcion.textContent = lista[i].texto;
            select.appendChild(opcion);
        }
    }
};
