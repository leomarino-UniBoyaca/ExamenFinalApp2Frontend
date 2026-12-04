// Pantalla de inicio de sesion (login.html): valida el formulario y consume POST /login de ms-auth

const formulario = document.getElementById('formulario-login');
const campoUsuario = document.getElementById('usuario');
const campoContrasena = document.getElementById('contrasena');
const botonIngresar = document.getElementById('boton-ingresar');
const botonVerClave = document.getElementById('boton-ver-clave');
const avisoLogin = document.getElementById('aviso-login');


// Si ya hay una sesion guardada se confirma con GET /validar y, si sirve, se pasa directo al sistema
async function revisarSesionPrevia() {
    if (!Sesion.existe()) {
        return;
    }

    const respuesta = await Api.get(CONFIG.URL_AUTH, '/validar', null);

    if (respuesta.exito) {
        window.location.href = 'index.html';
    } else if (respuesta.codigo == 0) {
        // Sin conexion: se conserva la sesion y se avisa
        mostrarAviso(respuesta.mensaje);
    } else {
        // Token vencido o invalido: Api.peticion ya borro la sesion, aqui se asegura
        Sesion.cerrar();
    }
}


// Revisa los datos antes de enviarlos, devuelve un objeto { campo: mensaje } (vacio si todo esta bien)
function validarFormulario(usuario, contrasena) {
    const errores = {};

    if (usuario == '') {
        errores.usuario = 'Ingrese su usuario o correo';
    } else if (usuario.length > 150) {
        errores.usuario = 'No puede superar los 150 caracteres';
    }

    // La contrasena no se recorta porque los espacios pueden ser parte de ella
    if (contrasena == '') {
        errores.contrasena = 'Ingrese su contraseña';
    }

    return errores;
}


// Se ejecuta al enviar el formulario: valida, llama a ms-auth y guarda la sesion
async function enviarLogin(evento) {
    evento.preventDefault();

    Formularios.limpiarErrores(formulario);
    ocultarAviso();

    const usuario = campoUsuario.value.trim();
    const contrasena = campoContrasena.value;

    const errores = validarFormulario(usuario, contrasena);

    if (Formularios.hayErrores(errores)) {
        Formularios.mostrarErrores(formulario, errores);
        Formularios.enfocarPrimerError(formulario);
        return;
    }

    botonIngresar.disabled = true;
    botonIngresar.textContent = 'Ingresando...';

    const respuesta = await Api.post(CONFIG.URL_AUTH, '/login', { usuario: usuario, contrasena: contrasena });

    if (respuesta.exito) {
        Sesion.guardar(respuesta.datos.token, respuesta.datos.usuario);
        Mensajes.exito(respuesta.mensaje);

        // Pausa corta para alcanzar a leer el mensaje antes de cambiar de pagina
        setTimeout(function () {
            window.location.href = 'index.html';
        }, 700);

        return;
    }

    mostrarAviso(respuesta.mensaje);

    botonIngresar.disabled = false;
    botonIngresar.textContent = 'Ingresar';
}


// Muestra el error del servicio dentro de la tarjeta (el mensaje se escribe con textContent)
function mostrarAviso(mensaje) {
    avisoLogin.textContent = mensaje;
    avisoLogin.hidden = false;
}


// Oculta el aviso (se llama al enviar de nuevo)
function ocultarAviso() {
    avisoLogin.textContent = '';
    avisoLogin.hidden = true;
}


// Alterna entre mostrar y ocultar la contrasena
function alternarClave() {
    if (campoContrasena.type == 'password') {
        campoContrasena.type = 'text';
        botonVerClave.textContent = 'Ocultar';
        botonVerClave.setAttribute('aria-pressed', 'true');
    } else {
        campoContrasena.type = 'password';
        botonVerClave.textContent = 'Mostrar';
        botonVerClave.setAttribute('aria-pressed', 'false');
    }
}


// Arranque: se conectan los eventos y se revisa si ya habia una sesion
formulario.addEventListener('submit', enviarLogin);
botonVerClave.addEventListener('click', alternarClave);
revisarSesionPrevia();
