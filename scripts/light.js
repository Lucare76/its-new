// La foto iniziale prende la luce che c'e' adesso a Ischia: giorno, tramonto (o alba) e notte.
// Di giorno non scarica nulla. Per vederla a un'altra ora: aggiungere ?ora=21:30 all'indirizzo.
(() => {
    const media = document.querySelector('#hero .hero-media');
    const photo = media && media.querySelector('img');
    const script = document.currentScript;
    const connection = navigator.connection;
    if (!photo || !script || (connection && connection.saveData)) return;

    // Altezza del sole in gradi sopra l'orizzonte, a Ischia.
    const sunHeight = (date) => {
        const rad = Math.PI / 180;
        const days = date.getTime() / 86400000 - 10957.5;
        const anomaly = (357.529 + 0.98560028 * days) * rad;
        const mean = 280.459 + 0.98564736 * days;
        const longitude = (mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * rad;
        const tilt = 23.439 * rad;
        const rise = Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude));
        const fall = Math.asin(Math.sin(tilt) * Math.sin(longitude));
        const hour = (280.46062 + 360.98564737 * days + 13.95) * rad - rise;
        const place = 40.73 * rad;
        return Math.asin(Math.sin(place) * Math.sin(fall) + Math.cos(place) * Math.cos(fall) * Math.cos(hour)) / rad;
    };
    const moment = () => {
        const now = new Date();
        const asked = (new URLSearchParams(window.location.search).get('ora') || '').match(/^([01]?\d|2[0-3])(?::([0-5]\d))?$/);
        if (!asked) return now;
        const [hour, minute] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' }).format(now).split(':').map(Number);
        return new Date(now.getTime() + ((Number(asked[1]) - hour) * 60 + Number(asked[2] || 0) - minute) * 60000);
    };

    const height = sunHeight(moment());
    const light = height > 5 ? 'giorno' : height > -5 ? 'tramonto' : 'notte';
    media.dataset.light = light;
    if (light === 'giorno') return;

    // sea.js aspetta questa foto, cosi' le onde hanno i colori giusti.
    window.itsLight = new Promise((done) => {
        const load = () => {
            const image = new Image();
            const size = window.matchMedia('(max-width: 767px)').matches ? 1200 : 1800;
            image.alt = '';
            image.className = `${photo.className} hero-light`;
            image.src = new URL(`../assets/hero-ischia-${light}-${size}.webp`, script.src).href;
            image.decode().then(() => {
                media.append(image);
                image.getBoundingClientRect();
                image.classList.add('is-on');
                done(image);
            }).catch(() => done(null));
        };
        if (document.readyState === 'complete') load();
        else window.addEventListener('load', load, { once: true });
    });
})();
