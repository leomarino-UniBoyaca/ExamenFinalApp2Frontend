// Listado de empleados (empleados.html): consulta GET /empleados con filtros y cambia el estado con PATCH /empleados/{id}/estado

const formularioFiltros = document.getElementById('formulario-filtros');
const cuerpoEmpleados = document.getElementById('lista-empleados');
const resumenEmpleados = document.getElementById('resumen-empleados');
const botonLimpiar = document.getElementById('boton-limpiar');


// Consulta los empleados con los filtros que estan en pantalla y dibuja la tabla
async function cargarEmpleados() {
    mostrarFilaUnica('Cargando empleados...');
    resumenEmpleados.textContent = '';

    const filtros = {
        documento: document.getElementById('documento').value.trim(),
        area: document.getElementById('area').value.trim(),
        estado: document.getElementById('estado').value
    };

    const respuesta = await Api.get(CONFIG.URL_EMPLEADOS, '/empleados', filtros);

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


// Dibuja una fila por empleado, o un aviso si la consulta no trajo resultados
function dibujarTabla(empleados) {
    cuerpoEmpleados.replaceChildren();

    if (empleados.length == 0) {
        mostrarFilaUnica('No se encontraron empleados con los filtros aplicados');
        resumenEmpleados.textContent = '';
        return;
    }

    for (let i = 0; i < empleados.length; i++) {
        cuerpoEmpleados.appendChild(crearFila(empleados[i]));
    }

    resumenEmpleados.textContent = Formato.cantidad(empleados.length, 'empleado encontrado', 'empleados encontrados');
}


// Arma la fila de un empleado con sus datos, la etiqueta de estado y los botones de accion
function crearFila(empleado) {
    const fila = document.createElement('tr');

    if (empleado.estado == 'inactivo') {
        fila.className = 'fila-inactiva';
    }

    agregarCelda(fila, empleado.documento);
    agregarCelda(fila, empleado.nombres + ' ' + empleado.apellidos);
    agregarCelda(fila, empleado.correo).className = 'celda-correo';
    agregarCelda(fila, empleado.telefono);
    agregarCelda(fila, empleado.cargo);
    agregarCelda(fila, empleado.area);
    agregarCelda(fila, Formato.fecha(empleado.fecha_ingreso));

    // El estado se muestra con texto y con una clase, para no depender solo del estilo
    const celdaEstado = document.createElement('td');
    const etiqueta = document.createElement('span');

    if (empleado.estado == 'activo') {
        etiqueta.className = 'etiqueta etiqueta-ok';
        etiqueta.textContent = 'Activo';
    } else {
        etiqueta.className = 'etiqueta etiqueta-inactivo';
        etiqueta.textContent = 'Inactivo';
    }

    celdaEstado.appendChild(etiqueta);
    fila.appendChild(celdaEstado);

    fila.appendChild(crearAcciones(empleado));

    return fila;
}


// Crea los botones Editar (abre el formulario con el id) y Activar o Inactivar segun el estado actual
function crearAcciones(empleado) {
    const celda = document.createElement('td');
    const contenedor = document.createElement('div');
    contenedor.className = 'acciones-tabla';

    const nombre = empleado.nombres + ' ' + empleado.apellidos;

    const editar = document.createElement('a');
    editar.className = 'boton boton-secundario boton-pequeno';
    editar.href = 'empleado-formulario.html?id=' + empleado.id;
    editar.textContent = 'Editar';
    editar.setAttribute('aria-label', 'Editar a ' + nombre);

    const cambiar = document.createElement('button');
    cambiar.type = 'button';
    cambiar.className = 'boton boton-secundario boton-pequeno';

    let estadoNuevo;

    if (empleado.estado == 'activo') {
        estadoNuevo = 'inactivo';
        cambiar.textContent = 'Inactivar';
    } else {
        estadoNuevo = 'activo';
        cambiar.textContent = 'Activar';
    }

    cambiar.setAttribute('aria-label', cambiar.textContent + ' a ' + nombre);
    cambiar.addEventListener('click', function () {
        cambiarEstado(empleado, estadoNuevo, cambiar);
    });

    contenedor.appendChild(editar);
    contenedor.appendChild(cambiar);
    celda.appendChild(contenedor);

    return celda;
}


// Cambia el estado del empleado en ms-empleados y recarga el listado (se llama desde crearAcciones)
async function cambiarEstado(empleado, estadoNuevo, boton) {
    // Al inactivar se pide confirmacion porque el empleado ya no podra recibir nuevas incapacidades
    if (estadoNuevo == 'inactivo') {
        const nombre = empleado.nombres + ' ' + empleado.apellidos;
        const confirmado = window.confirm('¿Desea inactivar a ' + nombre + '? No se podrán registrar nuevas incapacidades para este empleado.');

        if (!confirmado) {
            return;
        }
    }

    boton.disabled = true;

    const respuesta = await Api.patch(CONFIG.URL_EMPLEADOS, '/empleados/' + empleado.id + '/estado', { estado: estadoNuevo });

    if (Navegacion.sesionVencida(respuesta)) {
        return;
    }

    if (respuesta.exito) {
        Mensajes.exito(respuesta.mensaje);
        cargarEmpleados();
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
    cuerpoEmpleados.replaceChildren(fila);
}


// Arranque: se conectan los eventos y se carga el listado completo
formularioFiltros.addEventListener('submit', function (evento) {
    evento.preventDefault();
    cargarEmpleados();
});

botonLimpiar.addEventListener('click', function () {
    formularioFiltros.reset();
    cargarEmpleados();
});

cargarEmpleados();
