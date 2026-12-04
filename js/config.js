// Configuracion general del frontend (los demas archivos de js/ la leen)
const CONFIG = {

    // Direccion de cada microservicio (cada uno corre en su propio puerto)
    URL_AUTH: 'http://localhost:8001',
    URL_EMPLEADOS: 'http://localhost:8002',
    URL_INCAPACIDADES: 'http://localhost:8003',
    URL_SEGUIMIENTO: 'http://localhost:8004',

    // Nombre con el que se guarda la sesion en el navegador (lo usa js/sesion.js)
    CLAVE_SESION: 'sesion_incapacidades'
};
