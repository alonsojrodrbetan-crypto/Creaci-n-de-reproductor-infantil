const slider = document.getElementById('slider');
const slides = [...slider.querySelectorAll('.slide')];
const minis  = [...document.querySelectorAll('.mini')];

/* Índice del video que se está viendo. Empieza en el primero y solo cambia
   cuando se pulsa una miniatura (nada de cambios automáticos). */
let indiceActual = 0;

/* Devuelve el <video> que corresponde al índice actual */
function videoActual() {
    return slides[indiceActual];
}

/* Pausa todos los videos menos el indicado */
function pausarOtros(video) {
    slides.forEach(v => { if (v !== video) v.pause(); });
}

/* ---- Ir a una diapositiva (solo se llama al pulsar una miniatura) ---- */
function irA(i) {
    if (i < 0 || i >= slides.length) return;
    indiceActual = i;
    slider.scrollTo({ left: slider.clientWidth * i, behavior: 'smooth' });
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
   No cambia de video ni lo reproduce: solo refleja lo que ya está en pantalla. */
const observador = new IntersectionObserver(entradas => {
    entradas.forEach(en => {
        if (en.intersectionRatio > 0.6) {
            indiceActual = slides.indexOf(en.target);
            marcarActiva();
        } else {
            en.target.pause();
        }
    });
}, { root: slider, threshold: [0.6] });

slides.forEach(v => observador.observe(v));
