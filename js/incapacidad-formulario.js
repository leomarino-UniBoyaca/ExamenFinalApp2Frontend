// Formulario de incapacidades (incapacidad-formulario.html): registra con POST /incapacidades o edita con PUT /incapacidades/{id}
// Si la direccion trae ?id=NUMERO el formulario trabaja en modo edicion

const formularioIncapacidad = document.getElementById('formulario-incapacidad');
const botonGuardar = document.getElementById('boton-guardar');
const tituloPagina = document.getElementById('titulo-pagina');
const contenedorEstado = document.getElementById('contenedor-estado');
const notaEdicion = document.getElementById('nota-edicion');
const textoDias = document.getElementById('dias-calculados');
const selectEmpleado = document.getElementById('empleado_id');

const idIncapacidad = new URLSearchParams(window.location.search).get('id');


// Prepara la pantalla: llena las listas y, si hay id, carga la incapacidad para editarla
async function iniciarFormulario() {
    Catalogos.llenarSelect(document.getElementById('tipo'), Catalogos.TIPOS, 'Seleccione un tipo');
    Catalogos.llenarSelect(document.getElementById('estado'), Catalogos.ESTADOS, null);

    if (idIncapacidad == null) {
        await cargarEmpleadosActivos();
        return;
    }

    // El id debe ser un numero entero, si no se vuelve al listado
    if (!/^\d+$/.test(idIncapacidad)) {
        Mensajes.error('La incapacidad indicada no es válida');
        volverAlListado(1500);
        return;
    }

    tituloPagina.textContent = 'Editar incapacidad';
    document.title = 'Editar incapacidad - Gestión de Incapacidades Médicas';
    contenedorEstado.hidden = false;
    notaEdicion.hidden = false;

    botonGuardar.disabled = true;

    const respuesta = await Api.get(CONFIG.URL_INCAPACIDADES, '/incapacidades/' + idIncapacidad, null);

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (!respuesta.exito) {
        Mensajes.error(respuesta.mensaje);
        volverAlListado(2000);
        return;
    }

    // Una incapacidad finalizada queda cerrada
    if (respuesta.datos.estado == 'finalizada') {
        Mensajes.error('La incapacidad ya está finalizada y no se puede modificar');
        volverAlListado(2000);
        return;
    }

    llenarFormulario(respuesta.datos);
    calcularDias();
    botonGuardar.disabled = false;
}


// Consulta los empleados activos en ms-empleados y los pone en la lista de empleados (solo en el registro)
async function cargarEmpleadosActivos() {
    const respuesta = await Api.get(CONFIG.URL_EMPLEADOS, '/empleados', { estado: 'activo' });

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    selectEmpleado.replaceChildren();

    const inicial = document.createElement('option');
    inicial.value = '';
    inicial.textContent = 'Seleccione un empleado';
    selectEmpleado.appendChild(inicial);

    if (!respuesta.exito) {
        Mensajes.error('No se pudo cargar la lista de empleados: ' + respuesta.mensaje);
        return;
    }

    for (let i = 0; i < respuesta.datos.length; i++) {
        const empleado = respuesta.datos[i];
        const opcion = document.createElement('option');

        opcion.value = empleado.id;
        opcion.textContent = empleado.nombres + ' ' + empleado.apellidos + ' (' + empleado.documento + ')';
        selectEmpleado.appendChild(opcion);
    }

    if (respuesta.datos.length == 0) {
        Mensajes.error('No hay empleados activos para registrar una incapacidad');
    }
}


// Escribe los datos de la incapacidad que se va a editar y bloquea los campos que no se pueden cambiar
function llenarFormulario(incapacidad) {
    // El empleado puede estar inactivo y no aparecer en la lista de activos, por eso se crea una sola opcion con su nombre
    selectEmpleado.replaceChildren();

    const opcion = document.createElement('option');
    opcion.value = incapacidad.empleado_id;
    opcion.textContent = incapacidad.empleado;

    if (incapacidad.empleado_documento != null) {
        opcion.textContent = incapacidad.empleado + ' (' + incapacidad.empleado_documento + ')';
    }

    selectEmpleado.appendChild(opcion);

    formularioIncapacidad.elements['tipo'].value = incapacidad.tipo;
    formularioIncapacidad.elements['entidad_medica'].value = incapacidad.entidad_medica;
    formularioIncapacidad.elements['diagnostico_general'].value = incapacidad.diagnostico_general;

    formularioIncapacidad.elements['fecha_inicio'].value = incapacidad.fecha_inicio;
    formularioIncapacidad.elements['fecha_fin'].value = incapacidad.fecha_fin;
    formularioIncapacidad.elements['observaciones'].value = incapacidad.observaciones || '';
    formularioIncapacidad.elements['estado'].value = incapacidad.estado;

    // Estos cuatro campos no los modifica ms-incapacidades al editar
    selectEmpleado.disabled = true;
    formularioIncapacidad.elements['tipo'].disabled = true;
    formularioIncapacidad.elements['entidad_medica'].disabled = true;
    formularioIncapacidad.elements['diagnostico_general'].disabled = true;
}


// Muestra los dias de incapacidad segun las fechas escogidas (se llama al cambiar las fechas)
function calcularDias() {
    const inicio = formularioIncapacidad.elements['fecha_inicio'].value;
    const fin = formularioIncapacidad.elements['fecha_fin'].value;
    const dias = Validar.diasEntre(inicio, fin);

    if (dias == 0) {
        textoDias.textContent = 'Días de incapacidad: seleccione las fechas para calcularlos';
    } else {
        textoDias.textContent = 'Días de incapacidad: ' + dias;
    }
}


// Lee los campos del formulario ya sin espacios sobrantes
function leerCampos() {
    const campos = formularioIncapacidad.elements;

    return {
        empleado_id: campos['empleado_id'].value,
        fecha_inicio: campos['fecha_inicio'].value,
        fecha_fin: campos['fecha_fin'].value,
        tipo: campos['tipo'].value,
        diagnostico_general: campos['diagnostico_general'].value.trim(),
        entidad_medica: campos['entidad_medica'].value.trim(),
        observaciones: campos['observaciones'].value.trim()
    };
}


// Revisa los datos antes de enviarlos, devuelve un objeto { campo: mensaje } (vacio si todo esta bien)
function validarIncapacidad(datos) {
    const errores = {};

    // En la edicion el empleado, el tipo, la entidad y el diagnostico no se envian, por eso no se revisan
    if (idIncapacidad == null) {
        if (datos.empleado_id == '') {
            errores.empleado_id = 'Seleccione un empleado';
        }

        if (datos.tipo == '') {
            errores.tipo = 'Seleccione un tipo de incapacidad';
        }

        if (datos.entidad_medica == '') {
            errores.entidad_medica = 'Este campo es obligatorio';
        } else if (datos.entidad_medica.length > 150) {
            errores.entidad_medica = 'No puede superar los 150 caracteres';
        }

        if (datos.diagnostico_general == '') {
            errores.diagnostico_general = 'Este campo es obligatorio';
        } else if (datos.diagnostico_general.length > 1000) {
            errores.diagnostico_general = 'No puede superar los 1000 caracteres';
        }
    }

    if (datos.observaciones.length > 1000) {
        errores.observaciones = 'No puede superar los 1000 caracteres';
    }

    // Fechas: obligatorias, reales y con la final igual o posterior a la inicial
    if (datos.fecha_inicio == '') {
        errores.fecha_inicio = 'Este campo es obligatorio';
    } else if (!Validar.fechaReal(datos.fecha_inicio)) {
        errores.fecha_inicio = 'Debe ser una fecha real con formato AAAA-MM-DD';
    } else if (datos.fecha_inicio < '2000-01-01') {
        errores.fecha_inicio = 'La fecha de inicio no puede ser anterior al año 2000';
    }

    if (datos.fecha_fin == '') {
        errores.fecha_fin = 'Este campo es obligatorio';
    } else if (!Validar.fechaReal(datos.fecha_fin)) {
        errores.fecha_fin = 'Debe ser una fecha real con formato AAAA-MM-DD';
    }

    if (errores.fecha_inicio == undefined && errores.fecha_fin == undefined && datos.fecha_fin < datos.fecha_inicio) {
        errores.fecha_fin = 'La fecha fin no puede ser menor a la fecha inicio';
    }

    return errores;
}


// Se ejecuta al enviar el formulario: valida, llama a ms-incapacidades y vuelve al listado si todo sale bien
async function enviarIncapacidad(evento) {
    evento.preventDefault();

    Formularios.limpiarErrores(formularioIncapacidad);

    const datos = leerCampos();
    const errores = validarIncapacidad(datos);

    if (Formularios.hayErrores(errores)) {
        Formularios.mostrarErrores(formularioIncapacidad, errores);
        Formularios.enfocarPrimerError(formularioIncapacidad);
        return;
    }

    botonGuardar.disabled = true;
    botonGuardar.textContent = 'Guardando...';

    let respuesta;

    if (idIncapacidad == null) {
        respuesta = await Api.post(CONFIG.URL_INCAPACIDADES, '/incapacidades', datos);
    } else {
        // Al editar solo se envian los campos que el servicio permite modificar
        const cambios = {
            fecha_inicio: datos.fecha_inicio,
            fecha_fin: datos.fecha_fin,
            observaciones: datos.observaciones,
            estado: formularioIncapacidad.elements['estado'].value
        };

        respuesta = await Api.put(CONFIG.URL_INCAPACIDADES, '/incapacidades/' + idIncapacidad, cambios);
    }

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (respuesta.exito) {
        Mensajes.exito(respuesta.mensaje);
        volverAlListado(900);
        return;
    }

    // Los errores por campo que devuelve el servicio (cruce de fechas, empleado inactivo, etc.) se marcan en el formulario
    if (respuesta.errores != undefined) {
        const sinCampo = Formularios.mostrarErrores(formularioIncapacidad, respuesta.errores);
        Formularios.enfocarPrimerError(formularioIncapacidad);

        for (let i = 0; i < sinCampo.length; i++) {
            Mensajes.error(sinCampo[i]);
        }
    }

    Mensajes.error(respuesta.mensaje);

    botonGuardar.disabled = false;
    botonGuardar.textContent = 'Guardar incapacidad';
}


// Regresa al listado despues de unos milisegundos para alcanzar a leer el mensaje
function volverAlListado(espera) {
    setTimeout(function () {
        window.location.href = 'incapacidades.html';
    }, espera);
}


// Arranque: se conectan los eventos y se prepara el formulario
formularioIncapacidad.addEventListener('submit', enviarIncapacidad);
formularioIncapacidad.elements['fecha_inicio'].addEventListener('change', calcularDias);
formularioIncapacidad.elements['fecha_fin'].addEventListener('change', calcularDias);
iniciarFormulario();
