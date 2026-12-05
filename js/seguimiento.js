// Seguimiento (seguimiento.html): consulta el historial con GET /seguimientos y registra con POST /seguimientos
// Las incapacidades para las listas se consultan en ms-incapacidades con GET /incapacidades
// Si la direccion trae ?incapacidad=NUMERO esa incapacidad queda escogida en el registro y en el historial

const formularioSeguimiento = document.getElementById('formulario-seguimiento');
const formularioFiltros = document.getElementById('formulario-filtros');
const botonGuardar = document.getElementById('boton-guardar');
const botonLimpiar = document.getElementById('boton-limpiar');
const cuerpoSeguimientos = document.getElementById('lista-seguimientos');
const resumenSeguimientos = document.getElementById('resumen-seguimientos');
const resumenIncapacidad = document.getElementById('resumen-incapacidad');
const selectRegistro = document.getElementById('incapacidad_id');
const selectFiltro = document.getElementById('filtro_incapacidad');

// Incapacidades consultadas en ms-incapacidades (se guardan para dar nombre a cada seguimiento)
let incapacidades = [];

const incapacidadInicial = new URLSearchParams(window.location.search).get('incapacidad');


// Arranque de la pantalla: llena listas, carga las incapacidades y luego el historial
async function iniciarPagina() {
    Catalogos.llenarSelect(document.getElementById('estado'), Catalogos.ESTADOS, null);
    Catalogos.llenarSelect(document.getElementById('filtro_estado'), Catalogos.ESTADOS, 'Todos');

    // Valores por defecto del registro: hoy y el usuario con la sesion iniciada
    formularioSeguimiento.elements['fecha'].value = Validar.hoy();

    const usuario = Sesion.obtenerUsuario();

    if (usuario != null) {
        formularioSeguimiento.elements['usuario_responsable'].value = usuario.usuario;
    }

    await cargarIncapacidades();

    // Si venia una incapacidad en la direccion, se escoge en las dos listas
    if (incapacidadInicial != null && buscarIncapacidad(incapacidadInicial) != null) {
        selectFiltro.value = incapacidadInicial;
        selectRegistro.value = incapacidadInicial;
        ajustarEstadoRegistro();
    }

    cargarHistorial();
}


// Consulta las incapacidades y llena las dos listas (la del registro sin las finalizadas)
async function cargarIncapacidades() {
    const respuesta = await Api.get(CONFIG.URL_INCAPACIDADES, '/incapacidades', null);

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (!respuesta.exito) {
        Mensajes.error('No se pudo cargar la lista de incapacidades: ' + respuesta.mensaje);
        incapacidades = [];
    } else {
        incapacidades = respuesta.datos;
    }

    // Se recuerda la opcion escogida para no perderla al recargar las listas despues de registrar
    const escogidaRegistro = selectRegistro.value;
    const escogidaFiltro = selectFiltro.value;

    selectRegistro.replaceChildren();
    selectFiltro.replaceChildren();

    agregarOpcion(selectRegistro, '', 'Seleccione una incapacidad');
    agregarOpcion(selectFiltro, '', 'Todas');

    for (let i = 0; i < incapacidades.length; i++) {
        const texto = describirIncapacidad(incapacidades[i]);

        agregarOpcion(selectFiltro, incapacidades[i].id, texto);

        if (incapacidades[i].estado != 'finalizada') {
            agregarOpcion(selectRegistro, incapacidades[i].id, texto);
        }
    }

    selectRegistro.value = escogidaRegistro;
    selectFiltro.value = escogidaFiltro;
}


// Agrega una opcion a un select (se llama desde cargarIncapacidades)
function agregarOpcion(select, valor, texto) {
    const opcion = document.createElement('option');
    opcion.value = valor;
    opcion.textContent = texto;
    select.appendChild(opcion);
}


// Texto de una incapacidad para las listas: numero, empleado, fechas y estado
function describirIncapacidad(incapacidad) {
    return 'N.º ' + incapacidad.id + ' - ' + incapacidad.empleado + ' (' + Formato.fecha(incapacidad.fecha_inicio) + ' al ' + Formato.fecha(incapacidad.fecha_fin) + ') - ' + Catalogos.textoEstado(incapacidad.estado);
}


// Busca una incapacidad por su id entre las consultadas, devuelve null si no esta
function buscarIncapacidad(id) {
    for (let i = 0; i < incapacidades.length; i++) {
        if (String(incapacidades[i].id) == String(id)) {
            return incapacidades[i];
        }
    }

    return null;
}


// Al escoger una incapacidad en el registro, el estado propuesto es el que ya tiene (se cambia solo si hace falta)
function ajustarEstadoRegistro() {
    const incapacidad = buscarIncapacidad(selectRegistro.value);

    if (incapacidad != null) {
        formularioSeguimiento.elements['estado'].value = incapacidad.estado;
    }
}


// Consulta el historial con los filtros que estan en pantalla y dibuja la tabla
async function cargarHistorial() {
    mostrarFilaUnica('Cargando historial...');
    resumenSeguimientos.textContent = '';

    const desde = document.getElementById('fecha_desde').value;
    const hasta = document.getElementById('fecha_hasta').value;

    // Se revisa el rango antes de consultar para avisar de inmediato
    if (desde != '' && hasta != '' && hasta < desde) {
        mostrarFilaUnica('Revise las fechas del filtro');
        Mensajes.error('La fecha hasta no puede ser menor a la fecha desde');
        return;
    }

    const filtros = {
        incapacidad_id: selectFiltro.value,
        estado: document.getElementById('filtro_estado').value,
        fecha_desde: desde,
        fecha_hasta: hasta,
        usuario: document.getElementById('filtro_usuario').value.trim()
    };

    mostrarResumenIncapacidad(selectFiltro.value);

    const respuesta = await Api.get(CONFIG.URL_SEGUIMIENTO, '/seguimientos', filtros);

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (!respuesta.exito) {
        mostrarFilaUnica('No se pudo cargar el historial');
        Mensajes.error(respuesta.mensaje);
        return;
    }

    dibujarTabla(respuesta.datos);
}


// Si el filtro tiene una incapacidad escogida, muestra su estado actual encima de la tabla
function mostrarResumenIncapacidad(id) {
    const incapacidad = buscarIncapacidad(id);

    resumenIncapacidad.replaceChildren();

    if (incapacidad == null) {
        resumenIncapacidad.hidden = true;
        return;
    }

    const texto = document.createElement('p');
    texto.appendChild(document.createTextNode('Incapacidad N.º ' + incapacidad.id + ' de ' + incapacidad.empleado + ' (' + incapacidad.dias_incapacidad + ' días). Estado actual: '));
    texto.appendChild(Catalogos.crearEtiquetaEstado(incapacidad.estado));

    resumenIncapacidad.appendChild(texto);
    resumenIncapacidad.hidden = false;
}


// Dibuja una fila por seguimiento, o un aviso si la consulta no trajo resultados
function dibujarTabla(seguimientos) {
    cuerpoSeguimientos.replaceChildren();

    if (seguimientos.length == 0) {
        mostrarFilaUnica('No se encontraron seguimientos con los filtros aplicados');
        resumenSeguimientos.textContent = '';
        return;
    }

    for (let i = 0; i < seguimientos.length; i++) {
        cuerpoSeguimientos.appendChild(crearFila(seguimientos[i]));
    }

    resumenSeguimientos.textContent = Formato.cantidad(seguimientos.length, 'seguimiento encontrado', 'seguimientos encontrados');
}


// Arma la fila de un seguimiento con la fecha, la incapacidad, la etiqueta de estado, el comentario y el responsable
function crearFila(seguimiento) {
    const fila = document.createElement('tr');

    agregarCelda(fila, Formato.fecha(seguimiento.fecha)).className = 'celda-numero';

    // Si la incapacidad no se pudo consultar solo se muestra su numero
    const incapacidad = buscarIncapacidad(seguimiento.incapacidad_id);
    let textoIncapacidad = 'N.º ' + seguimiento.incapacidad_id;

    if (incapacidad != null) {
        textoIncapacidad = textoIncapacidad + ' - ' + incapacidad.empleado;
    }

    agregarCelda(fila, textoIncapacidad);

    const celdaEstado = document.createElement('td');
    celdaEstado.appendChild(Catalogos.crearEtiquetaEstado(seguimiento.estado));
    fila.appendChild(celdaEstado);

    agregarCelda(fila, seguimiento.comentario).className = 'celda-comentario';
    agregarCelda(fila, seguimiento.usuario_responsable);

    return fila;
}


// Revisa los datos del registro antes de enviarlos, devuelve un objeto { campo: mensaje } (vacio si todo esta bien)
function validarSeguimiento(datos) {
    const errores = {};

    if (datos.incapacidad_id == '') {
        errores.incapacidad_id = 'Seleccione una incapacidad';
    }

    if (datos.fecha == '') {
        errores.fecha = 'Este campo es obligatorio';
    } else if (!Validar.fechaReal(datos.fecha)) {
        errores.fecha = 'Debe ser una fecha real con formato AAAA-MM-DD';
    } else if (datos.fecha < '2000-01-01') {
        errores.fecha = 'La fecha no puede ser anterior al año 2000';
    }

    // No se aceptan comentarios vacios
    if (datos.comentario == '') {
        errores.comentario = 'El comentario no puede estar vacío';
    } else if (datos.comentario.length > 1000) {
        errores.comentario = 'No puede superar los 1000 caracteres';
    }

    if (datos.usuario_responsable == '') {
        errores.usuario_responsable = 'Este campo es obligatorio';
    } else if (datos.usuario_responsable.length > 100) {
        errores.usuario_responsable = 'No puede superar los 100 caracteres';
    }

    // Una incapacidad rechazada no se puede finalizar (la misma regla de los servicios)
    const incapacidad = buscarIncapacidad(datos.incapacidad_id);

    if (errores.incapacidad_id == undefined && incapacidad != null && incapacidad.estado == 'rechazada' && datos.estado == 'finalizada') {
        errores.estado = 'Una incapacidad rechazada no se puede finalizar';
    }

    return errores;
}


// Se ejecuta al enviar el registro: valida, llama a ms-seguimiento y recarga las listas y el historial
async function enviarSeguimiento(evento) {
    evento.preventDefault();

    Formularios.limpiarErrores(formularioSeguimiento);

    const campos = formularioSeguimiento.elements;

    const datos = {
        incapacidad_id: campos['incapacidad_id'].value,
        fecha: campos['fecha'].value,
        comentario: campos['comentario'].value.trim(),
        estado: campos['estado'].value,
        usuario_responsable: campos['usuario_responsable'].value.trim()
    };

    const errores = validarSeguimiento(datos);

    if (Formularios.hayErrores(errores)) {
        Formularios.mostrarErrores(formularioSeguimiento, errores);
        Formularios.enfocarPrimerError(formularioSeguimiento);
        return;
    }

    botonGuardar.disabled = true;
    botonGuardar.textContent = 'Registrando...';

    const respuesta = await Api.post(CONFIG.URL_SEGUIMIENTO, '/seguimientos', datos);

    botonGuardar.disabled = false;
    botonGuardar.textContent = 'Registrar seguimiento';

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (!respuesta.exito) {
        // Los errores por campo que devuelve el servicio se marcan en el formulario
        if (respuesta.errores != undefined) {
            const sinCampo = Formularios.mostrarErrores(formularioSeguimiento, respuesta.errores);
            Formularios.enfocarPrimerError(formularioSeguimiento);

            for (let i = 0; i < sinCampo.length; i++) {
                Mensajes.error(sinCampo[i]);
            }
        }

        Mensajes.error(respuesta.mensaje);
        return;
    }

    Mensajes.exito(respuesta.mensaje);

    // El comentario se limpia para el siguiente registro, lo demas se conserva
    campos['comentario'].value = '';

    // El estado de la incapacidad pudo cambiar, por eso se vuelven a consultar las incapacidades antes de dibujar el historial
    await cargarIncapacidades();
    ajustarEstadoRegistro();
    cargarHistorial();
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

    celda.colSpan = 5;
    celda.className = 'celda-vacia';
    celda.textContent = texto;

    fila.appendChild(celda);
    cuerpoSeguimientos.replaceChildren(fila);
}


// Arranque: se conectan los eventos y se prepara la pantalla
formularioSeguimiento.addEventListener('submit', enviarSeguimiento);
selectRegistro.addEventListener('change', ajustarEstadoRegistro);

formularioFiltros.addEventListener('submit', function (evento) {
    evento.preventDefault();
    cargarHistorial();
});

botonLimpiar.addEventListener('click', function () {
    formularioFiltros.reset();
    cargarHistorial();
});

iniciarPagina();
