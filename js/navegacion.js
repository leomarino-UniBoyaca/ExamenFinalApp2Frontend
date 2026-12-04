// Navegacion comun de las paginas protegidas: revisa la sesion, dibuja la cabecera con el menu y cierra la sesion
// Cada pagina protegida debe tener <header id="cabecera-app" class="cabecera cabecera-app"></header> y <body class="verificando">

// Modulos del sistema: nombre del menu, pagina que abre y descripcion (la usa js/panel.js en las tarjetas de inicio)
const MODULOS = [
    { nombre: 'Inicio', pagina: 'index.html', descripcion: 'Panel principal y estado de los servicios' },
    { nombre: 'Empleados', pagina: 'empleados.html', descripcion: 'Registro, edición y estado de los empleados' },
    { nombre: 'Incapacidades', pagina: 'incapacidades.html', descripcion: 'Registro y control de las incapacidades médicas' },
    { nombre: 'Seguimiento', pagina: 'seguimiento.html', descripcion: 'Historial de seguimientos de cada incapacidad' }
];


const Navegacion = {

    // Punto de entrada: confirma la sesion con GET /validar de ms-auth y solo entonces muestra la pagina
    async iniciar() {
        if (!Sesion.existe()) {
            this.irALogin();
            return;
        }

        const respuesta = await Api.get(CONFIG.URL_AUTH, '/validar', null);

        if (respuesta.exito) {
            // Se refrescan los datos del usuario por si cambiaron desde el ultimo inicio de sesion
            Sesion.guardar(Sesion.obtenerToken(), respuesta.datos.usuario);
            this.mostrarPagina(respuesta.datos.usuario);
            return;
        }

        // Sin conexion con ms-auth no se puede saber si el token sirve: se deja ver la pagina con los datos guardados
        if (respuesta.codigo == 0) {
            this.mostrarPagina(Sesion.obtenerUsuario());
            Mensajes.error(respuesta.mensaje);
            return;
        }

        // Token vencido o invalido
        Sesion.cerrar();
        this.irALogin();
    },


    // Dibuja la cabecera y quita la marca "verificando" que mantenia oculto el contenido
    mostrarPagina(usuario) {
        this.dibujarCabecera(usuario);
        document.body.classList.remove('verificando');
    },


    // Lleva a la pantalla de inicio de sesion (replace evita que el boton "atras" regrese a la pagina protegida)
    irALogin() {
        window.location.replace('login.html');
    },


    // Devuelve el nombre del archivo de la pagina actual (si la ruta termina en "/" es el inicio)
    paginaActual() {
        const pagina = window.location.pathname.split('/').pop();

        if (pagina == '') {
            return 'index.html';
        }

        return pagina;
    },


    // Arma la cabecera: titulo, datos del usuario, boton de cierre de sesion y menu de modulos
    dibujarCabecera(usuario) {
        const cabecera = document.getElementById('cabecera-app');

        if (cabecera == null) {
            return;
        }

        cabecera.replaceChildren();

        // Fila superior: marca a la izquierda y usuario a la derecha
        const fila = this.crear('div', 'contenedor cabecera-fila', null);

        const marca = this.crear('a', 'marca', null);
        marca.href = 'index.html';
        marca.appendChild(this.crear('span', 'marca-titulo', 'Gestión de Incapacidades Médicas'));
        marca.appendChild(this.crear('span', 'marca-sub', 'Corporate Solutions'));

        const zonaUsuario = this.crear('div', 'usuario-sesion', null);
        const datos = this.crear('div', 'usuario-datos', null);

        if (usuario != null) {
            datos.appendChild(this.crear('span', 'usuario-nombre', usuario.nombre));
            datos.appendChild(this.crear('span', 'usuario-rol', usuario.rol));
        }

        const botonSalir = this.crear('button', 'boton boton-secundario', 'Cerrar sesión');
        botonSalir.type = 'button';
        botonSalir.addEventListener('click', function () {
            Navegacion.cerrarSesion(botonSalir);
        });

        zonaUsuario.appendChild(datos);
        zonaUsuario.appendChild(botonSalir);

        fila.appendChild(marca);
        fila.appendChild(zonaUsuario);

        // Fila inferior: menu con un enlace por modulo, el de la pagina actual queda marcado
        const contenedorMenu = this.crear('div', 'contenedor', null);
        const menu = this.crear('nav', 'menu', null);
        menu.setAttribute('aria-label', 'Módulos del sistema');

        const lista = document.createElement('ul');
        const actual = this.paginaActual();

        for (let i = 0; i < MODULOS.length; i++) {
            const item = document.createElement('li');
            const enlace = this.crear('a', null, MODULOS[i].nombre);
            enlace.href = MODULOS[i].pagina;

            if (MODULOS[i].pagina == actual) {
                enlace.setAttribute('aria-current', 'page');
            }

            item.appendChild(enlace);
            lista.appendChild(item);
        }

        menu.appendChild(lista);
        contenedorMenu.appendChild(menu);

        cabecera.appendChild(fila);
        cabecera.appendChild(contenedorMenu);
    },


    // Cierra la sesion: avisa a ms-auth con POST /logout y, pase lo que pase, borra la sesion local
    async cerrarSesion(boton) {
        boton.disabled = true;
        boton.textContent = 'Cerrando...';

        await Api.post(CONFIG.URL_AUTH, '/logout', null);

        Sesion.cerrar();
        this.irALogin();
    },


    // Los modulos la llaman con cada respuesta: si el token ya no sirve (Api lo marca) se vuelve al login
    // Devuelve true cuando la sesion vencio, para que el modulo deje de procesar la respuesta
    sesionVencida(respuesta) {
        if (respuesta.sesionVencida) {
            this.irALogin();
            return true;
        }

        return false;
    },


    // Crea un elemento con clase y texto opcionales (lo usa dibujarCabecera)
    crear(etiqueta, clase, texto) {
        const elemento = document.createElement(etiqueta);

        if (clase != null) {
            elemento.className = clase;
        }

        if (texto != null) {
            elemento.textContent = texto;
        }

        return elemento;
    }
};


// Arranque: se revisa la sesion apenas carga la pagina
Navegacion.iniciar();
