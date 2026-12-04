# frontend-incapacidades

Aplicación web de gestión de incapacidades médicas de "Corporate Solutions". Consume por medio de `fetch` los cuatro microservicios del proyecto (ms-auth, ms-empleados, ms-incapacidades y ms-seguimiento). Está hecha solo con HTML5, CSS3 y JavaScript sin librerías externas.

## Puesta en marcha

Las direcciones de los microservicios se configuran en `js/config.js` (por defecto los puertos 8001 a 8004).

Cada microservicio se inicia desde su propia carpeta con:

    php -S localhost:8001 -t public

(cambiando el puerto según el servicio). El frontend se sirve desde esta carpeta con:

    php -S localhost:5500

y se abre en `http://localhost:5500`.
