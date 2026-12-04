// Panel de inicio (index.html): saludo y tarjetas de acceso a los modulos (la lista sale de MODULOS en js/navegacion.js)

// Escribe quien tiene la sesion iniciada
function dibujarSaludo() {
    const saludo = document.getElementById('saludo');
    const usuario = Sesion.obtenerUsuario();

    if (usuario == null) {
        return;
    }

    saludo.textContent = 'Sesión iniciada como ' + usuario.nombre + ' (' + usuario.rol + '). Seleccione un módulo para continuar.';
}


// Crea una tarjeta enlace por cada modulo, menos el de inicio
function dibujarTarjetas() {
    const zona = document.getElementById('modulos-panel');

    for (let i = 0; i < MODULOS.length; i++) {
        if (MODULOS[i].pagina == 'index.html') {
            continue;
        }

        const tarjeta = document.createElement('a');
        tarjeta.className = 'modulo-tarjeta';
        tarjeta.href = MODULOS[i].pagina;

        const titulo = document.createElement('h3');
        titulo.textContent = MODULOS[i].nombre;

        const descripcion = document.createElement('p');
        descripcion.textContent = MODULOS[i].descripcion;

        tarjeta.appendChild(titulo);
        tarjeta.appendChild(descripcion);
        zona.appendChild(tarjeta);
    }
}


// Arranque
dibujarSaludo();
dibujarTarjetas();
