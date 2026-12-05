// Formulario de empleados (empleado-formulario.html): crea con POST /empleados o edita con PUT /empleados/{id}
// Si la direccion trae ?id=NUMERO el formulario trabaja en modo edicion

const formularioEmpleado = document.getElementById('formulario-empleado');
const botonGuardar = document.getElementById('boton-guardar');
const tituloPagina = document.getElementById('titulo-pagina');
const contenedorEstado = document.getElementById('contenedor-estado');

// Campos de texto del formulario, en el mismo orden en que aparecen en pantalla
const CAMPOS_EMPLEADO = ['nombres', 'apellidos', 'documento', 'correo', 'telefono', 'cargo', 'area', 'fecha_ingreso'];

// Longitud maxima de cada campo (igual a la que valida ms-empleados)
const MAXIMOS_EMPLEADO = {
    nombres: 100,
    apellidos: 100,
    documento: 30,
    correo: 150,
    telefono: 30,
    cargo: 100,
    area: 100
};

// Nombre que se muestra en los mensajes segun el campo
const NOMBRES_CAMPO = {
    nombres: 'Los nombres',
    apellidos: 'Los apellidos',
    documento: 'El documento',
    correo: 'El correo',
    telefono: 'El teléfono',
    cargo: 'El cargo',
    area: 'El área',
    fecha_ingreso: 'La fecha de ingreso'
};

const idEmpleado = new URLSearchParams(window.location.search).get('id');


// Prepara la pantalla: si hay id carga el empleado para editarlo
async function iniciarFormulario() {
    if (idEmpleado == null) {
        return;
    }

    // El id debe ser un numero entero, si no se vuelve al listado
    if (!/^\d+$/.test(idEmpleado)) {
        Mensajes.error('El empleado indicado no es válido');
        volverAlListado(1500);
        return;
    }

    tituloPagina.textContent = 'Editar empleado';
    document.title = 'Editar empleado - Gestión de Incapacidades Médicas';
    contenedorEstado.hidden = false;

    botonGuardar.disabled = true;

    const respuesta = await Api.get(CONFIG.URL_EMPLEADOS, '/empleados/' + idEmpleado, null);

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (!respuesta.exito) {
        Mensajes.error(respuesta.mensaje);
        volverAlListado(2000);
        return;
    }

    llenarFormulario(respuesta.datos);
    botonGuardar.disabled = false;
}


// Escribe en los campos los datos del empleado que se va a editar (se llama desde iniciarFormulario)
function llenarFormulario(empleado) {
    for (let i = 0; i < CAMPOS_EMPLEADO.length; i++) {
        const nombre = CAMPOS_EMPLEADO[i];
        formularioEmpleado.elements[nombre].value = empleado[nombre];
    }

    formularioEmpleado.elements['estado'].value = empleado.estado;
}


// Lee los campos del formulario y devuelve un objeto con sus valores ya sin espacios sobrantes
function leerCampos() {
    const datos = {};

    for (let i = 0; i < CAMPOS_EMPLEADO.length; i++) {
        const nombre = CAMPOS_EMPLEADO[i];
        datos[nombre] = formularioEmpleado.elements[nombre].value.trim();
    }

    datos.correo = datos.correo.toLowerCase();

    return datos;
}


// Revisa los datos antes de enviarlos, devuelve un objeto { campo: mensaje } (vacio si todo esta bien)
function validarEmpleado(datos) {
    const errores = {};

    // Obligatorios y longitud maxima
    for (let i = 0; i < CAMPOS_EMPLEADO.length; i++) {
        const nombre = CAMPOS_EMPLEADO[i];

        if (datos[nombre] == '') {
            errores[nombre] = 'Este campo es obligatorio';
        } else if (MAXIMOS_EMPLEADO[nombre] != undefined && datos[nombre].length > MAXIMOS_EMPLEADO[nombre]) {
            errores[nombre] = NOMBRES_CAMPO[nombre] + ' no puede superar los ' + MAXIMOS_EMPLEADO[nombre] + ' caracteres';
        }
    }

    // Formato de documento, correo y telefono
    if (errores.documento == undefined && !/^[0-9A-Za-z]{5,30}$/.test(datos.documento)) {
        errores.documento = 'Debe tener entre 5 y 30 caracteres alfanuméricos';
    }

    if (errores.correo == undefined && !Validar.correo(datos.correo)) {
        errores.correo = 'El correo electrónico no es válido';
    }

    if (errores.telefono == undefined && !/^\+?[0-9]{7,15}$/.test(datos.telefono)) {
        errores.telefono = 'Debe tener entre 7 y 15 dígitos (puede iniciar con +)';
    }

    // La fecha debe existir, no ser futura y no ser anterior a 1950
    if (errores.fecha_ingreso == undefined) {
        if (!Validar.fechaReal(datos.fecha_ingreso)) {
            errores.fecha_ingreso = 'Debe ser una fecha real con formato AAAA-MM-DD';
        } else if (datos.fecha_ingreso > Validar.hoy()) {
            errores.fecha_ingreso = 'La fecha de ingreso no puede ser futura';
        } else if (datos.fecha_ingreso < '1950-01-01') {
            errores.fecha_ingreso = 'La fecha de ingreso no puede ser anterior a 1950';
        }
    }

    return errores;
}


// Se ejecuta al enviar el formulario: valida, llama a ms-empleados y vuelve al listado si todo sale bien
async function enviarEmpleado(evento) {
    evento.preventDefault();

    Formularios.limpiarErrores(formularioEmpleado);

    const datos = leerCampos();
    const errores = validarEmpleado(datos);

    if (Formularios.hayErrores(errores)) {
        Formularios.mostrarErrores(formularioEmpleado, errores);
        Formularios.enfocarPrimerError(formularioEmpleado);
        return;
    }

    botonGuardar.disabled = true;
    botonGuardar.textContent = 'Guardando...';

    let respuesta;

    if (idEmpleado == null) {
        respuesta = await Api.post(CONFIG.URL_EMPLEADOS, '/empleados', datos);
    } else {
        datos.estado = formularioEmpleado.elements['estado'].value;
        respuesta = await Api.put(CONFIG.URL_EMPLEADOS, '/empleados/' + idEmpleado, datos);
    }

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (respuesta.exito) {
        Mensajes.exito(respuesta.mensaje);
        volverAlListado(900);
        return;
    }

    // Los errores por campo que devuelve el servicio (documento o correo repetido, por ejemplo) se marcan en el formulario
    if (respuesta.errores != undefined) {
        const sinCampo = Formularios.mostrarErrores(formularioEmpleado, respuesta.errores);
        Formularios.enfocarPrimerError(formularioEmpleado);

        for (let i = 0; i < sinCampo.length; i++) {
            Mensajes.error(sinCampo[i]);
        }
    }

    Mensajes.error(respuesta.mensaje);

    botonGuardar.disabled = false;
    botonGuardar.textContent = 'Guardar empleado';
}


// Regresa al listado despues de unos milisegundos para alcanzar a leer el mensaje
function volverAlListado(espera) {
    setTimeout(function () {
        window.location.href = 'empleados.html';
    }, espera);
}


// Arranque: se conecta el evento y se carga el empleado si es una edicion
formularioEmpleado.addEventListener('submit', enviarEmpleado);
iniciarFormulario();
