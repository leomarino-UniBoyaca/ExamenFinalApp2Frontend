// Panel "Estado de los servicios" de index.html: consulta /estado de cada microservicio con Api.get

// Lista de servicios a verificar (las direcciones salen de js/config.js)
const SERVICIOS = [
    { nombre: 'ms-auth', url: CONFIG.URL_AUTH },
    { nombre: 'ms-empleados', url: CONFIG.URL_EMPLEADOS },
    { nombre: 'ms-incapacidades', url: CONFIG.URL_INCAPACIDADES },
    { nombre: 'ms-seguimiento', url: CONFIG.URL_SEGUIMIENTO }
];


// Consulta los cuatro servicios al tiempo y dibuja una fila por cada uno
async function verificarServicios() {
    const cuerpo = document.getElementById('lista-servicios');
    const boton = document.getElementById('boton-verificar');

    boton.disabled = true;
    boton.textContent = 'Verificando...';
    cuerpo.replaceChildren();

    const consultas = [];

    for (let i = 0; i < SERVICIOS.length; i++) {
        consultas.push(Api.get(SERVICIOS[i].url, '/estado', null));
    }

    const resultados = await Promise.all(consultas);
    let fallas = 0;

    for (let i = 0; i < SERVICIOS.length; i++) {
        cuerpo.appendChild(crearFila(SERVICIOS[i], resultados[i]));

        if (resultados[i].codigo != 200) {
            fallas++;
        }
    }

    if (fallas == 0) {
        Mensajes.exito('Los cuatro servicios responden correctamente');
    } else {
        Mensajes.error('Hay ' + fallas + ' servicio(s) sin respuesta o con fallas en la base de datos');
    }

    boton.disabled = false;
    boton.textContent = 'Verificar de nuevo';
}


// Arma la fila de la tabla para un servicio (se llama desde verificarServicios)
function crearFila(servicio, resultado) {
    const fila = document.createElement('tr');

    const celdaNombre = document.createElement('td');
    celdaNombre.textContent = servicio.nombre;

    const celdaUrl = document.createElement('td');
    celdaUrl.textContent = servicio.url;

    // El estado se muestra con texto y con una clase, para no depender solo del estilo
    const celdaEstado = document.createElement('td');
    const etiqueta = document.createElement('span');

    if (resultado.codigo == 200) {
        etiqueta.className = 'etiqueta etiqueta-ok';
        etiqueta.textContent = 'Disponible';
    } else if (resultado.codigo == 0) {
        etiqueta.className = 'etiqueta etiqueta-falla';
        etiqueta.textContent = 'Sin respuesta';
    } else {
        etiqueta.className = 'etiqueta etiqueta-falla';
        etiqueta.textContent = 'Con fallas';
    }

    celdaEstado.appendChild(etiqueta);

    const celdaDetalle = document.createElement('td');
    celdaDetalle.textContent = armarDetalle(resultado);

    fila.appendChild(celdaNombre);
    fila.appendChild(celdaUrl);
    fila.appendChild(celdaEstado);
    fila.appendChild(celdaDetalle);

    return fila;
}


// Convierte la respuesta de /estado en un texto corto (ejemplo: "base_datos: conectada")
function armarDetalle(resultado) {
    // Sin conexion o respuesta invalida: se muestra el mensaje que armo Api.peticion
    if (resultado.codigo == 0 || resultado.servicio == undefined) {
        return resultado.mensaje || 'Sin información';
    }

    const partes = [];

    for (const clave in resultado) {
        if (clave != 'servicio' && clave != 'codigo') {
            partes.push(clave + ': ' + resultado[clave]);
        }
    }

    return partes.join('; ');
}


// Arranque: se verifica al cargar la pagina y cada vez que se pulsa el boton
document.getElementById('boton-verificar').addEventListener('click', verificarServicios);
verificarServicios();
