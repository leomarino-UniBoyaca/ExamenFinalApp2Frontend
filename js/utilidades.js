// Funciones pequenas para dar formato a los datos que se muestran en pantalla (las usan los modulos)
const Formato = {

    // Convierte una fecha AAAA-MM-DD en DD/MM/AAAA (se parte el texto para evitar problemas de zona horaria)
    fecha(texto) {
        if (texto == null || texto == '') {
            return '';
        }

        const partes = String(texto).split('-');

        if (partes.length != 3) {
            return texto;
        }

        return partes[2].substring(0, 2) + '/' + partes[1] + '/' + partes[0];
    },


    // Elige entre singular y plural segun la cantidad (ejemplo: "1 empleado", "3 empleados")
    cantidad(numero, singular, plural) {
        if (numero == 1) {
            return numero + ' ' + singular;
        }

        return numero + ' ' + plural;
    }
};
