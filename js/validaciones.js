// Validaciones y calculos de fechas que comparten los formularios (las reglas son las mismas que aplican los microservicios)
const Validar = {

    // Indica si el texto es una fecha que existe en el calendario con formato AAAA-MM-DD
    fechaReal(texto) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
            return false;
        }

        const partes = texto.split('-');
        const anio = Number(partes[0]);
        const mes = Number(partes[1]);
        const dia = Number(partes[2]);

        const fecha = new Date(Date.UTC(anio, mes - 1, dia));

        return fecha.getUTCFullYear() == anio && fecha.getUTCMonth() == mes - 1 && fecha.getUTCDate() == dia;
    },


    // Fecha de hoy en AAAA-MM-DD (se arma con la hora local, toISOString puede adelantar el dia por la zona horaria)
    hoy() {
        const ahora = new Date();
        const mes = String(ahora.getMonth() + 1).padStart(2, '0');
        const dia = String(ahora.getDate()).padStart(2, '0');

        return ahora.getFullYear() + '-' + mes + '-' + dia;
    },


    // Revisa de forma sencilla que el correo tenga el formato texto@dominio.extension
    correo(texto) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto);
    },


    // Cuenta los dias entre dos fechas incluyendo el primero y el ultimo (igual que ms-incapacidades)
    // Devuelve 0 si alguna fecha no es valida o si la final es menor a la inicial
    diasEntre(inicio, fin) {
        if (!this.fechaReal(inicio) || !this.fechaReal(fin) || fin < inicio) {
            return 0;
        }

        const a = inicio.split('-');
        const b = fin.split('-');

        const tiempoInicio = Date.UTC(Number(a[0]), Number(a[1]) - 1, Number(a[2]));
        const tiempoFin = Date.UTC(Number(b[0]), Number(b[1]) - 1, Number(b[2]));

        return Math.round((tiempoFin - tiempoInicio) / 86400000) + 1;
    }
};
