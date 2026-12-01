// ★ RETOS de la escena de Cinemática. Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js
// (comprobarRetos). Los retos de «Copia la gráfica» se guardan aparte (js/copia.js).
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-cinematica-retos',
    retos: [
        { id: 'linea', txt: 'Justo en la línea: haz que el coche frene y se pare en la línea del semáforo (x = 32 m).', pista: 'Ejemplo «Frena en el semáforo»: cambia v₀ o a.' },
        { id: 'vuelta', txt: 'Da la vuelta: consigue que el móvil se pare un instante y vuelva, con la aceleración siempre igual.', pista: 'En MRUA, con v₀ y a de signos contrarios y sin «Se para en v = 0».' },
        { id: 'negativa', txt: 'Negativa y cada vez más deprisa: una velocidad negativa que aumenta de rapidez.' },
        { id: 'copia-mru', n: 5, txt: 'Copia las cinco gráficas de MRU (2.º ESO).' },
        { id: 'copia-mrua', n: 5, txt: 'Copia las cinco gráficas de MRUA (4.º ESO).' },
        { id: 'mano', txt: 'Pulso firme: en «Muévelo tú», sigue una gráfica más del 80 % del tiempo.' },
    ],
    progreso: (r, d) => {
        if (r.id === 'copia-mru' || r.id === 'copia-mrua') {
            const ini = r.id === 'copia-mru' ? 1 : 6, ok = retosSuperados();
            return [0, 1, 2, 3, 4].filter(i => ok.includes(ini + i)).length / 5;
        }
        return d.hechos[r.id] ? 1 : 0;
    },
});
