// Listado de incapacidades (incapacidades.html): consulta GET /incapacidades con filtros y finaliza con PATCH /incapacidades/{id}/finalizar

const formularioFiltros = document.getElementById('formulario-filtros');
const cuerpoIncapacidades = document.getElementById('lista-incapacidades');
const resumenIncapacidades = document.getElementById('resumen-incapacidades');
const botonLimpiar = document.getElementById('boton-limpiar');


// Consulta las incapacidades con los filtros que estan en pantalla y dibuja la tabla
async function cargarIncapacidades() {
    mostrarFilaUnica('Cargando incapacidades...');
    resumenIncapacidades.textContent = '';

    const desde = document.getElementById('fecha_desde').value;
    const hasta = document.getElementById('fecha_hasta').value;

    // Se revisa el rango antes de consultar para avisar de inmediato
    if (desde != '' && hasta != '' && hasta < desde) {
        mostrarFilaUnica('Revise las fechas del filtro');
        Mensajes.error('La fecha hasta no puede ser menor a la fecha desde');
        return;
    }

    const filtros = {
        empleado: document.getElementById('empleado').value.trim(),
        fecha_desde: desde,
        fecha_hasta: hasta,
        estado: document.getElementById('estado').value,
        tipo: document.getElementById('tipo').value
    };

    const respuesta = await Api.get(CONFIG.URL_INCAPACIDADES, '/incapacidades', filtros);

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (!respuesta.exito) {
        mostrarFilaUnica('No se pudo cargar el listado');
        Mensajes.error(respuesta.mensaje);
        return;
    }

    dibujarTabla(respuesta.datos);
}


// Dibuja una fila por incapacidad, o un aviso si la consulta no trajo resultados
function dibujarTabla(incapacidades) {
    cuerpoIncapacidades.replaceChildren();

    if (incapacidades.length == 0) {
        mostrarFilaUnica('No se encontraron incapacidades con los filtros aplicados');
        resumenIncapacidades.textContent = '';
        return;
    }

    for (let i = 0; i < incapacidades.length; i++) {
        cuerpoIncapacidades.appendChild(crearFila(incapacidades[i]));
    }

    resumenIncapacidades.textContent = Formato.cantidad(incapacidades.length, 'incapacidad encontrada', 'incapacidades encontradas');
}


// Arma la fila de una incapacidad con sus datos, la etiqueta de estado y los botones de accion
function crearFila(incapacidad) {
    const fila = document.createElement('tr');

    agregarCelda(fila, incapacidad.id).className = 'celda-numero';

    // El empleado se muestra con su nombre y debajo el documento
    const celdaEmpleado = document.createElement('td');
    celdaEmpleado.textContent = incapacidad.empleado;

    if (incapacidad.empleado_documento != null) {
        const documento = document.createElement('div');
        documento.className = 'ayuda';
        documento.textContent = 'Doc. ' + incapacidad.empleado_documento;
        celdaEmpleado.appendChild(documento);
    }

    fila.appendChild(celdaEmpleado);

    agregarCelda(fila, Catalogos.textoTipo(incapacidad.tipo));
    agregarCelda(fila, Formato.fecha(incapacidad.fecha_inicio)).className = 'celda-numero';
    agregarCelda(fila, Formato.fecha(incapacidad.fecha_fin)).className = 'celda-numero';
    agregarCelda(fila, incapacidad.dias_incapacidad);
    agregarCelda(fila, incapacidad.entidad_medica);

    // El estado se muestra con texto y con un estilo distinto para cada uno (css/estados.css)
    const celdaEstado = document.createElement('td');
    celdaEstado.appendChild(Catalogos.crearEtiquetaEstado(incapacidad.estado));
    fila.appendChild(celdaEstado);

    fila.appendChild(crearAcciones(incapacidad));

    return fila;
}


// Crea los botones de la fila: Editar y Finalizar solo cuando el estado lo permite, y Seguimiento siempre
function crearAcciones(incapacidad) {
    const celda = document.createElement('td');
    const contenedor = document.createElement('div');
    contenedor.className = 'acciones-tabla';

    const referencia = 'la incapacidad ' + incapacidad.id + ' de ' + incapacidad.empleado;

    // Una incapacidad finalizada queda cerrada, por eso no se edita
    if (incapacidad.estado != 'finalizada') {
        const editar = document.createElement('a');
        editar.className = 'boton boton-secundario boton-pequeno';
        editar.href = 'incapacidad-formulario.html?id=' + incapacidad.id;
        editar.textContent = 'Editar';
        editar.setAttribute('aria-label', 'Editar ' + referencia);
        contenedor.appendChild(editar);
    }

    // Las incapacidades rechazadas o ya finalizadas no se pueden finalizar
    if (incapacidad.estado != 'finalizada' && incapacidad.estado != 'rechazada') {
        const finalizar = document.createElement('button');
        finalizar.type = 'button';
        finalizar.className = 'boton boton-secundario boton-pequeno';
        finalizar.textContent = 'Finalizar';
        finalizar.setAttribute('aria-label', 'Finalizar ' + referencia);
        finalizar.addEventListener('click', function () {
            finalizarIncapacidad(incapacidad, finalizar);
        });
        contenedor.appendChild(finalizar);
    }

    // El seguimiento abre su modulo con esta incapacidad ya seleccionada
    const seguimiento = document.createElement('a');
    seguimiento.className = 'boton boton-secundario boton-pequeno';
    seguimiento.href = 'seguimiento.html?incapacidad=' + incapacidad.id;
    seguimiento.textContent = 'Seguimiento';
    seguimiento.setAttribute('aria-label', 'Ver seguimiento de ' + referencia);
    contenedor.appendChild(seguimiento);

    celda.appendChild(contenedor);

    return celda;
}


// Marca la incapacidad como finalizada en ms-incapacidades y recarga el listado (se llama desde crearAcciones)
async function finalizarIncapacidad(incapacidad, boton) {
    const confirmado = window.confirm('¿Desea finalizar la incapacidad ' + incapacidad.id + ' de ' + incapacidad.empleado + '? Después ya no se podrá modificar.');

    if (!confirmado) {
        return;
    }

    boton.disabled = true;

    const respuesta = await Api.patch(CONFIG.URL_INCAPACIDADES, '/incapacidades/' + incapacidad.id + '/finalizar', null);

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (respuesta.exito) {
        Mensajes.exito(respuesta.mensaje);
        cargarIncapacidades();
    } else {
        Mensajes.error(respuesta.mensaje);
        boton.disabled = false;
    }
}


// Agrega una celda de texto a la fila y la devuelve por si se le quiere poner una clase (el texto se escribe con textContent)
function agregarCelda(fila, texto) {
    const celda = document.createElement('td');
    celda.textContent = texto;
    fila.appendChild(celda);

    return celda;
}


// Reemplaza el contenido de la tabla por una sola fila con un mensaje (cargando, error o sin resultados)
function mostrarFilaUnica(texto) {
    const fila = document.createElement('tr');
    const celda = document.createElement('td');

    celda.colSpan = 9;
    celda.className = 'celda-vacia';
    celda.textContent = texto;

    fila.appendChild(celda);
    cuerpoIncapacidades.replaceChildren(fila);
}


// Arranque: se llenan los filtros de estado y tipo, se conectan los eventos y se carga el listado completo
Catalogos.llenarSelect(document.getElementById('estado'), Catalogos.ESTADOS, 'Todos');
Catalogos.llenarSelect(document.getElementById('tipo'), Catalogos.TIPOS, 'Todos');

formularioFiltros.addEventListener('submit', function (evento) {
    evento.preventDefault();
    cargarIncapacidades();
});

botonLimpiar.addEventListener('click', function () {
    formularioFiltros.reset();
    cargarIncapacidades();
});

cargarIncapacidades();
