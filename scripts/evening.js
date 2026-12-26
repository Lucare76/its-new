// Ischia di sera, sopra il fondo pagina: scorrendo cala il buio, si accendono le luci e rientra l'aliscafo.
// Tutto segue lo scorrimento: nessuna animazione gira quando la scena non e' sullo schermo. Caricare dopo effects.js.
(() => {
    const footer = document.querySelector('.site-footer');
    if (!footer || !window.itsArt) return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (value) => Math.min(1, Math.max(0, value));
    // Profilo dei monti: serve anche per appoggiare le case sulla costa.
    const ridge = [[650, 292], [700, 280], [760, 266], [820, 240], [868, 222], [910, 190], [948, 172], [980, 146], [1006, 136], [1034, 120], [1062, 126], [1090, 122], [1124, 148], [1170, 160], [1215, 186], [1262, 194], [1320, 220], [1400, 236], [1490, 262], [1600, 276]];
    const top = (x) => {
        const i = Math.max(1, ridge.findIndex((point) => point[0] >= x));
        const [a, b] = [ridge[i - 1], ridge[i]];
        return a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0]));
    };
    // Numeri sempre uguali a ogni visita.
    let seed = 7;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

    const homes = [];
    const lamps = [];
    // Case basse a gradoni: fitte sulla riva, sempre piu' rade salendo.
    for (let row = 0; row < 7; row += 1) {
        for (let x = 716 + row * 14; x < 1590; x += (12 + random() * 12) * (1 + row * 0.55)) {
            const w = 8 + random() * 8;
            const h = 6 + random() * 4;
            const y = 301 - row * 9 - random() * 4;
            if (y - h > top(x + w / 2) + 8 && random() < 1 - row * 0.09) {
                homes.push(`M${x.toFixed(1)} ${y.toFixed(1)}v${(-h).toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}z`);
                if (random() < 0.7) lamps.push([x + w / 2 - 1.3, y - h + 2.2, random()]);
            }
        }
    }
    [[552, 214], [566, 206], [584, 212], [612, 210], [626, 200], [642, 214], [660, 218], [576, 232], [650, 236], [604, 240]].forEach(([x, y]) => lamps.push([x, y, random()]));
    const bridge = [712, 728, 744, 760].map((x) => [x, 285, random() * 0.4]);
    const lights = lamps.concat(bridge);
    const stars = Array.from({ length: 34 }, () => [random() * 1600, random() * 120, 0.7 + random() * 0.7]);

    // Strati separati: scorrendo cambiano solo opacita' e posizione, senza ridisegnare la scena.
    const layer = (name, body) => `<svg class="ev-layer ${name}" viewBox="0 0 1600 380" preserveAspectRatio="xMidYMax slice">${body}</svg>`;
    const sky = (id, stops) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('')}</linearGradient></defs><path fill="url(#${id})" d="M0 0h1600v302H0z"/>`;
    // Le luci si accendono a gruppi.
    const groups = 8;
    const glow = Array.from({ length: groups }, (none, group) => {
        const mine = lights.filter((light) => Math.min(groups - 1, Math.floor(light[2] * groups)) === group);
        return `<path d="${mine.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h2.600v3.200h-2.600z`).join('')}"/>`
            + `<path class="ev-glint" d="${mine.filter((light, index) => index % 2 === 0).map(([x, , on]) => `M${x.toFixed(1)} ${(306 + on * 6).toFixed(1)}h2.600v${(9 + on * 20).toFixed(1)}h-2.600z`).join('')}"/>`;
    }).map((body) => `<g>${body}</g>`).join('');

    const scene = document.createElement('div');
    scene.className = 'evening';
    scene.setAttribute('aria-hidden', 'true');
    scene.innerHTML = layer('', sky('ev-dusk', [[0, '#7fa3bd'], [0.55, '#d9c3b0'], [1, '#f0b27a']]))
        + layer('ev-night', `${sky('ev-dark', [[0, '#0a2536'], [1, '#2a5570']])}<g class="ev-stars">${stars.map(([x, y, r]) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}"/>`).join('')}</g>`)
        // Il monte, le case e il Castello Aragonese sul suo scoglio, con il ponte verso Ischia Ponte.
        + layer('', `<path class="ev-hill" d="M620 302L${ridge.map((point) => point.join(' ')).join('L')}V302z"/><path class="ev-homes" d="${homes.join('')}"/><path class="ev-castle" d="M486 302l6-10 12-5 4-16 9-9 3-19 10-10 2-13 8-6v-14h10v-7h12v7h9v-11h7v-6h9v8h6v-14c0-8 6-14 13-15v-7h2v7c7 1 13 7 13 15v14h7v-7h12v9h10v-5h9v12h8v9l6 5 3 15 9 8 3 18 8 10 4 12 11 5 5 10V303H486z"/><path class="ev-castle" d="M690 291h90v11h-90z"/><path class="ev-sea" d="M0 301h1600v79H0z"/>`)
        + layer('ev-lights', glow)
        + layer('ev-boat', `<g transform="translate(800 312)"><path class="ev-wake" d="M-86 27h80M-60 32h48"/>${window.itsArt.boat}</g>`);
    footer.before(scene);

    const night = scene.querySelector('.ev-night');
    const boat = scene.querySelector('.ev-boat');
    const bulbs = Array.from(scene.querySelectorAll('.ev-lights > g'), (item, group) => ({ item, at: 0.3 + (group / groups) * 0.55, on: false }));
    let now = 0;
    let frame = 0;
    let size = [1, 1];
    const measure = () => { size = [scene.clientWidth, scene.clientHeight]; };
    const draw = () => {
        night.style.opacity = clamp((now - 0.05) / 0.7).toFixed(3);
        bulbs.forEach((bulb) => {
            const on = now >= bulb.at;
            if (on === bulb.on) return;
            bulb.on = on;
            bulb.item.classList.toggle('is-on', on);
        });
        const scale = Math.max(size[0] / 1600, size[1] / 380);
        const from = -size[0] / 2 / scale - 80;
        boat.style.transform = `translateX(${((from + (100 - from) * (1 - (1 - now) ** 2)) * scale).toFixed(1)}px)`;
    };
    measure();
    if (calm.matches || !('IntersectionObserver' in window)) {
        now = 1;
        draw();
        return;
    }
    const goal = () => {
        const box = scene.getBoundingClientRect();
        const view = window.innerHeight;
        // Se sotto c'e' poca pagina la sera deve comunque finire prima del fondo.
        const below = document.documentElement.scrollHeight - window.scrollY - view;
        const start = view - box.top;
        return clamp(start / Math.max(1, Math.min(view * 0.72, start + below - 40)));
    };
    const tick = () => {
        const to = goal();
        now += (to - now) * 0.12;
        if (Math.abs(to - now) < 0.002) now = to;
        draw();
        frame = seen && now !== to ? requestAnimationFrame(tick) : 0;
    };
    let seen = false;
    const wake = () => { if (seen && !frame) frame = requestAnimationFrame(tick); };
    new IntersectionObserver(([entry]) => {
        seen = entry.isIntersecting;
        wake();
    }).observe(scene);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', () => { measure(); draw(); wake(); });
    draw();
})();
