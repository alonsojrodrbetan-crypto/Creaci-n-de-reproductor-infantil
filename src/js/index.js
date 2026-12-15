const slider = document.getElementById('slider');
const slides = [...slider.querySelectorAll('.slide')];
const minis  = [...document.querySelectorAll('.mini')];

/* Índice del video que se está viendo. Empieza en el primero y solo cambia
   cuando se pulsa una miniatura o se desliza el reproductor. */
let indiceActual = 0;

/* Devuelve el <video> que corresponde al índice actual */
function videoActual() {
    return slides[indiceActual];
}

/* Pausa todos los videos menos el indicado */
function pausarOtros(video) {
    slides.forEach(v => { if (v !== video) v.pause(); });
}

/* ---- Ir a un video y reproducirlo automáticamente al pulsar su botón ---- */
function irA(i) {
    if (i < 0 || i >= slides.length) return;

    // Pausa el video que se estaba viendo antes de cambiar.
    slides.forEach((v, n) => { if (n !== i) v.pause(); });

    indiceActual = i;
    const video = slides[i];

    // Cada botón empieza su video desde el principio y lo reproduce solo.
    video.currentTime = 0;
    const intento = video.play();

    // Si el navegador bloquea la reproducción, no rompemos la página.
    if (intento && typeof intento.catch === 'function') {
        intento.catch(error => {
            console.warn('No se pudo iniciar la reproducción:', error);
        });
    }

    slider.scrollTo({ left: slider.clientWidth * i, behavior: 'instant' });
    marcarActiva();
}

/* Marca la miniatura del video actual */
function marcarActiva() {
    minis.forEach((m, n) => m.classList.toggle('activo', n === indiceActual));
}

/* ---- Funciones de los botones ---- */
function playPause() {
    const v = videoActual();
    if (v.paused) {
        pausarOtros(v);
        v.play();
    } else {
        v.pause();
    }
}

function stop() {
    const v = videoActual();
    v.pause();
    v.currentTime = 0;
}

function skip(segundos) {
    const v = videoActual();
    const destino = v.currentTime + segundos;
    const duracion = v.duration;
    v.currentTime = (isFinite(duracion) && duracion > 0)
        ? Math.min(Math.max(destino, 0), duracion)
        : Math.max(destino, 0);
}

/* Si el usuario desliza con el ratón o el dedo, se actualiza la miniatura.
   No reproduce nada: solo refleja lo que ya está en pantalla.
   Se pausa el resto únicamente cuando un video es el que se ve, sin parar
   el que entra a mitad del desplazamiento. */
const observador = new IntersectionObserver(entradas => {
    entradas.forEach(en => {
        if (en.intersectionRatio > 0.6) {
            indiceActual = slides.indexOf(en.target);
            marcarActiva();
            slides.forEach(v => {
                if (v !== en.target && !v.paused) v.pause();
            });
        }
    });
}, { root: slider, threshold: [0.6] });

slides.forEach(v => observador.observe(v));
