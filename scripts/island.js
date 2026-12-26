// Giro dell'isola: scegli la zona nella tabella dei prezzi e l'auto ci va dal porto di Ischia.
// Costa: dati OpenStreetMap semplificati (licenza ODbL, citazione sotto la mappa). Caricare dopo effects.js.
(() => {
    const table = document.querySelector('.prices.zones');
    if (!table || !window.itsArt) return;

    const en = document.documentElement.lang === 'en';
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const land = 'M175 288L176 286L179 287L180 283L183 282L184 285L188 281L187 277L188 275L187 270L181 264L182 258L181 257L181 254L185 252L182 252L178 248L177 239L174 236L171 235L171 234L171 236L168 235L166 233L166 231L164 231L163 229L161 231L162 232L161 235L160 235L157 234L157 232L160 231L162 227L160 230L159 229L157 230L155 229L153 230L148 230L144 226L144 225L142 226L141 223L139 223L129 226L127 225L128 226L126 225L125 223L125 225L122 226L120 226L122 223L126 221L122 222L119 225L110 222L103 221L101 220L102 219L100 218L102 219L101 220L98 219L97 215L96 214L97 211L96 212L94 210L93 212L89 211L89 214L87 214L81 207L80 210L79 209L79 211L75 210L70 214L74 220L78 221L74 235L71 240L67 238L67 240L67 239L70 240L68 242L64 242L66 241L66 237L61 244L63 246L62 248L62 252L66 256L69 264L70 273L69 277L63 279L58 283L60 285L62 285L62 288L64 289L64 291L69 291L70 293L69 295L72 296L75 295L78 301L83 301L83 304L84 305L86 303L87 300L91 303L91 301L92 300L100 299L105 304L105 306L103 308L107 312L108 306L106 306L107 304L107 305L107 301L112 298L124 298L132 300L133 302L135 303L137 301L137 303L140 304L141 301L147 299L152 293L159 290L165 294L171 292L175 299L177 297L177 293L175 288Z';
    const routes = {
        'ischia-porto': [[159.0, 235.5], [171.3, 246.7]],
        'casamicciola': [[159.0, 235.5], [123.3, 228.0]],
        'lacco-ameno': [[159.0, 235.5], [123.3, 228.0], [98.7, 220.5]],
        'forio': [[159.0, 235.5], [123.3, 228.0], [98.7, 220.5], [82.0, 225.0], [67.5, 242.2]],
        'sant-angelo': [[159.0, 235.5], [154.5, 261.0], [134.4, 278.2], [115.5, 273.7], [104.3, 282.7], [106.0, 299.2]],
    };
    const smooth = (points) => {
        const out = [];
        for (let i = 0; i < points.length - 1; i += 1) {
            const [a, b, c, d] = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]];
            for (let s = 0; s < 14; s += 1) {
                const t = s / 14;
                out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
            }
        }
        return out.concat([points[points.length - 1]]);
    };
    const line = (points) => `M${points.map((p) => p.map((n) => n.toFixed(2)).join(' ')).join('L')}`;
    const zones = Array.from(table.tBodies[0].rows).map((row) => {
        const price = row.querySelector('[data-price]');
        const id = price ? price.dataset.price.replace('port.', '') : '';
        return { row, price, id, name: row.cells[0].textContent.trim(), points: routes[id] && smooth(routes[id]) };
    }).filter((zone) => zone.points);
    if (!zones.length) return;

    const last = (points) => points[points.length - 1];
    const map = document.createElement('div');
    map.className = 'island';
    map.innerHTML = `<div class="island-map"><svg viewBox="28 200 190 120" aria-hidden="true"><path class="island-land" d="${land}"/>`
        + `<g class="island-roads">${zones.map((zone) => `<path d="${line(zone.points)}"/>`).join('')}</g><path class="island-way"/>`
        + zones.map((zone, index) => `<g class="island-stop" data-zone="${index}"><circle class="island-hit" cx="${last(zone.points)[0]}" cy="${last(zone.points)[1]}" r="9"/><circle cx="${last(zone.points)[0]}" cy="${last(zone.points)[1]}" r="1.700"/></g>`).join('')
        + `<circle class="island-port" cx="${zones[0].points[0][0]}" cy="${zones[0].points[0][1]}" r="2.200"/>`
        + `<g class="island-car"><g>${window.itsArt.car}</g></g></svg>`
        + `<p class="island-tag"><span></span><strong></strong></p></div>`
        + `<p class="island-credit">${en ? 'Drive from the port. Map data' : 'Tragitto dal porto. Dati mappa'} © <a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">OpenStreetMap</a></p>`;
    table.before(map);
    const way = map.querySelector('.island-way');
    const car = map.querySelector('.island-car');
    const art = car.querySelector('svg');
    art.setAttribute('x', -28);
    art.setAttribute('y', -37);
    const stops = Array.from(map.querySelectorAll('.island-stop'));
    const [tagName, tagPrice] = map.querySelector('.island-tag').children;
    let frame = 0;
    let chosen = null;

    const go = (zone, animate) => {
        chosen = zone;
        const { points } = zone;
        const start = performance.now();
        const time = 700 + points.length * 22;
        cancelAnimationFrame(frame);
        zones.forEach((item, index) => {
            item.row.classList.toggle('is-picked', item === zone);
            item.button.setAttribute('aria-pressed', String(item === zone));
            stops[index].classList.toggle('is-on', item === zone);
            stops[index].classList.remove('arrived');
        });
        tagName.textContent = zone.name;
        tagPrice.textContent = zone.price.textContent.trim();
        map.classList.remove('arrived');
        const step = (now) => {
            const part = animate ? Math.min(1, Math.max(0, (now - start) / time)) : 1;
            const eased = part < 0.5 ? 2 * part * part : 1 - ((-2 * part + 2) ** 2) / 2;
            const span = eased * (points.length - 1);
            const index = Math.min(points.length - 2, Math.floor(span));
            const [a, b] = [points[index], points[index + 1]];
            const here = [0, 1].map((k) => a[k] + (b[k] - a[k]) * (span - index));
            way.setAttribute('d', line(points.slice(0, index + 1).concat([here])));
            car.setAttribute('transform', `translate(${here[0].toFixed(2)} ${here[1].toFixed(2)})`);
            car.firstChild.style.setProperty('--face', b[0] < a[0] - 0.02 ? -1 : 1);
            if (part < 1) {
                frame = requestAnimationFrame(step);
            } else {
                stops[zones.indexOf(zone)].classList.add('arrived');
                map.classList.add('arrived');
            }
        };
        step(start);
    };

    zones.forEach((zone, index) => {
        zone.button = document.createElement('button');
        zone.button.type = 'button';
        zone.button.textContent = zone.name;
        zone.row.cells[0].replaceChildren(zone.button);
        zone.button.addEventListener('click', () => {
            go(zone, !calm.matches);
            // Sul telefono la mappa puo' essere rimasta sopra lo schermo.
            map.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
        });
        stops[index].addEventListener('click', () => go(zone, !calm.matches));
    });
    table.classList.add('live');
    const first = zones.find((zone) => zone.id === 'forio') || zones[0];
    go(first, false);
    document.addEventListener('its:prices', () => { tagPrice.textContent = chosen.price.textContent.trim(); });

    // La prima volta che la mappa entra nello schermo l'auto parte da sola.
    if (!calm.matches && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            if (chosen === first) go(first, true);
        }, { threshold: 0.6 });
        observer.observe(map.firstChild);
    }
})();
