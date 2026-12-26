// Effetti del sito: conferma della richiesta, autobus sulle linee, totale dei prezzi.
// I disegni dei mezzi (window.itsArt) servono anche a route.js e gulf.js: caricare prima questo file.
(() => {
    const en = document.documentElement.lang === 'en';
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (value) => Math.min(1, Math.max(0, value));

    window.itsArt = {
        car: '<svg class="rider-car" viewBox="0 0 56 28" width="56" height="28"><path fill="currentColor" d="M3 21v-6c0-2 1-3 3-3.400l8-1.600 7-6C22.500 2.700 24 2 26 2h9c2 0 3.600.700 5 2l6.500 6 5 1.500c2 .6 3.500 2.300 3.500 4.500v5c0 .600-.400 1-1 1H4c-.600 0-1-.400-1-1z"/><path class="glass" d="M18.500 10.500 24 5.800c.600-.500 1.300-.800 2-.800h3v5.500zM32 5h3c1.200 0 2.200.400 3 1.200l4.300 4.300H32z"/><circle class="tyre" cx="15" cy="22" r="5"/><circle class="tyre" cx="43" cy="22" r="5"/><circle class="glass" cx="15" cy="22" r="2"/><circle class="glass" cx="43" cy="22" r="2"/></svg>',
        boat: '<svg class="rider-boat" viewBox="0 0 64 28" width="64" height="28"><path fill="currentColor" d="M4 14h56c-2 5-6 8-12 8H10c-3.500 0-6-3-6-8z"/><path fill="currentColor" d="M10 12.500V8c0-1.700 1.300-3 3-3h7l1.500-3H26l-.500 3H38c4 0 8 3 11 7.500z"/><path class="glass" d="M14 8h4v2.500h-4zM21 8h4v2.500h-4zM28 8h4v2.500h-4zM35 8h3c1.500 0 3 1 4.200 2.500H35z"/><path fill="#facc15" d="M8 16.500h48.500l-1.200 1.500H8.600z"/><path stroke="currentColor" stroke-width="2" d="m16 22-2 5m30-5 2 5M10 27h10m22 0h10"/></svg>',
        bus: '<svg class="rider-bus" viewBox="0 0 28 28" width="28" height="28"><path fill="currentColor" d="M6 3h16c2 0 3.500 1.500 3.500 3.500V22c0 .8-.7 1.500-1.500 1.500H4c-.8 0-1.500-.7-1.500-1.500V6.500C2.500 4.500 4 3 6 3z"/><path class="glass" d="M5.500 7.500h17V15h-17z"/><circle cx="7" cy="19.300" r="1.600" fill="#facc15"/><circle cx="21" cy="19.300" r="1.600" fill="#facc15"/><path fill="currentColor" d="M5 23h4v2.500H5zM19 23h4v2.500h-4z"/></svg>',
    };

    // 1. Conferma: l'aliscafo attraversa il golfo quando la richiesta e' stata inviata davvero.
    document.addEventListener('its:sent', ({ detail }) => {
        const { form, reference } = detail;
        const hero = form.id === 'hero-booking-form';
        const card = hero ? form.parentElement : null;
        const panel = document.createElement('div');
        panel.className = 'sent';
        panel.tabIndex = -1;
        panel.innerHTML = `<div class="sent-sea" aria-hidden="true"><i class="sent-line"></i><i class="sent-from"></i><i class="sent-to"></i><span class="sent-boat">${window.itsArt.boat}</span><b>${en ? 'Naples' : 'Napoli'}</b><b>Ischia</b></div>`
            + `<h3>${en ? 'Request sent' : 'Richiesta inviata'}</h3>`
            + `<p>${en ? 'We usually reply within a few hours. Your reference is' : 'Di solito ti rispondiamo entro poche ore. Il tuo riferimento è'} <strong></strong></p>`
            + `<button type="button" class="btn-secondary">${en ? 'Send another request' : 'Invia un\'altra richiesta'}</button>`;
        panel.querySelector('strong').textContent = reference || '';
        if (hero) card.classList.add('is-sent');
        else form.hidden = true;
        form.after(panel);
        panel.focus({ preventScroll: true });
        const box = panel.getBoundingClientRect();
        if (box.top < 100 || box.bottom > window.innerHeight) {
            panel.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
        }
        panel.querySelector('button').addEventListener('click', () => {
            panel.remove();
            if (hero) card.classList.remove('is-sent');
            else form.hidden = false;
            const first = form.querySelector('input:not([type="hidden"]):not([tabindex="-1"])');
            if (first) first.focus();
        });
    });

    // 2. Prezzi: quanti siete, quanto spendete in tutto. I numeri vengono letti dalla tabella.
    const table = document.querySelector('#prezzi .prices:not(.zones), #prices .prices:not(.zones)');
    if (table) {
        const rows = Array.from(table.tBodies[0].rows);
        const names = Array.from(table.tHead.rows[0].cells).slice(1).map((cell) => cell.textContent);
        const read = () => rows.map((row) => Array.from(row.cells).slice(1).map((cell) => Number(cell.textContent.match(/\d+(?:[.,]\d+)?/)[0].replace(',', '.'))));
        const money = (value) => (Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.', en ? '.' : ','));
        let each = read();
        const box = document.createElement('div');
        box.className = 'total';
        box.innerHTML = `<fieldset><legend>${en ? 'How many of you?' : 'In quanti siete?'}</legend><div class="total-pick">${rows.map((row, index) => `<label><input type="radio" name="total-people" value="${index + 1}"><span>${index + 1}</span></label>`).join('')}</div></fieldset>`
            + `<div class="trip-pick" role="radiogroup" aria-label="${en ? 'Trip' : 'Viaggio'}"><label><input type="radio" name="total-trip" value="arrival" checked><span>${en ? 'One way' : 'Solo andata'}</span></label><label><input type="radio" name="total-trip" value="round_trip"><span>${en ? 'Round trip' : 'Andata e ritorno'}</span></label></div>`
            + `<dl>${names.map((name) => `<div><dt>${name}</dt><dd>€<span></span></dd></div>`).join('')}</dl>`
            + `<p class="note">${en ? 'Total one way, for everyone.' : 'Totale a tratta, per tutti.'}</p>`;
        const link = table.closest('section').querySelector('a.text-link');
        link.before(box);
        const cells = Array.from(box.querySelectorAll('dd span'));
        const shown = cells.map(() => 0);
        const note = box.querySelector('.note');
        let people = 2;
        let trips = 1; // andata e ritorno = due tratte
        let frame = 0;
        const show = (count, animate) => {
            people = count;
            const from = shown.slice();
            const to = each[count - 1].map((price) => price * count * trips);
            const start = performance.now();
            rows.forEach((row, index) => row.classList.toggle('is-picked', index === count - 1));
            cancelAnimationFrame(frame);
            const step = (time) => {
                const part = animate ? clamp((time - start) / 350) : 1;
                const eased = 1 - (1 - part) ** 3;
                cells.forEach((cell, index) => {
                    shown[index] = from[index] + (to[index] - from[index]) * eased;
                    cell.textContent = part < 1 ? Math.round(shown[index]) : money(Math.round(to[index] * 100) / 100);
                });
                if (part < 1) frame = requestAnimationFrame(step);
            };
            step(start);
        };
        box.addEventListener('change', ({ target }) => {
            if (target.name === 'total-trip') {
                trips = target.value === 'round_trip' ? 2 : 1;
                note.textContent = trips === 2
                    ? (en ? 'Total round trip, for everyone.' : 'Totale andata e ritorno, per tutti.')
                    : (en ? 'Total one way, for everyone.' : 'Totale a tratta, per tutti.');
            }
            show(target.name === 'total-people' ? Number(target.value) : people, !calm.matches);
        });
        box.querySelector('input[value="2"]').checked = true;
        show(2, false);
        // Prezzi aggiornati dal gestionale: il totale segue la tabella.
        document.addEventListener('its:prices', () => { each = read(); show(people, false); });
        link.addEventListener('click', () => {
            const select = document.querySelector('[name="hero-people"]');
            const option = select && Array.from(select.options).find((item) => item.textContent.trim().startsWith(`${people} `));
            if (option) select.value = option.value;
            const trip = document.querySelector(`[name="hero-trip"][value="${trips === 2 ? 'round_trip' : 'arrival'}"]`);
            if (trip) {
                trip.checked = true;
                trip.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }

    // 3. Linee bus: l'autobus passa da una fermata all'altra seguendo lo scorrimento.
    const lines = Array.from(document.querySelectorAll('.timetable'));
    if (lines.length && !calm.matches && 'IntersectionObserver' in window) {
        const seen = new Set();
        let frame = 0;
        const trips = lines.map((list) => {
            const stops = Array.from(list.children);
            const bus = document.createElement('i');
            bus.className = 'bus-rider';
            bus.setAttribute('aria-hidden', 'true');
            bus.innerHTML = window.itsArt.bus;
            list.closest('.bus-line').append(bus);
            list.classList.add('ride');
            return { list, stops, bus, at: -1, now: 0, points: [] };
        });
        const measure = (trip) => {
            const base = trip.bus.offsetParent.getBoundingClientRect();
            trip.points = trip.stops.map((stop) => {
                const box = stop.getBoundingClientRect();
                return [box.left - base.left + 5, box.top - base.top + 11];
            });
        };
        const draw = (trip) => {
            const box = trip.list.getBoundingClientRect();
            const view = window.innerHeight;
            const goal = clamp((view * 0.72 - box.top) / (box.height + view * 0.1)) * (trip.stops.length - 1);
            trip.now += (goal - trip.now) * 0.16;
            if (Math.abs(goal - trip.now) < 0.004) trip.now = goal;
            const index = Math.min(trip.stops.length - 2, Math.floor(trip.now));
            const part = trip.now - index;
            const [a, b] = [trip.points[index], trip.points[index + 1]];
            const jump = Math.abs(a[0] - b[0]) > 20;
            // Fra una colonna e l'altra l'autobus non attraversa il testo: sparisce e riappare in cima.
            const x = jump ? (part < 0.5 ? a[0] : b[0]) : a[0];
            const y = jump ? (part < 0.5 ? a[1] : b[1]) : a[1] + (b[1] - a[1]) * part;
            trip.bus.style.transform = `translate(${x}px, ${y}px)`;
            trip.bus.style.opacity = jump ? Math.abs(part - 0.5) * 2 : 1;
            const near = Math.round(trip.now);
            if (near !== trip.at) {
                trip.at = near;
                trip.stops.forEach((stop, stopIndex) => {
                    stop.classList.toggle('reached', stopIndex <= near);
                    stop.classList.toggle('here', stopIndex === near);
                });
            }
            return trip.now !== goal;
        };
        const tick = () => {
            let moving = false;
            seen.forEach((trip) => { moving = draw(trip) || moving; });
            frame = moving ? requestAnimationFrame(tick) : 0;
        };
        const wake = () => {
            if (!frame && seen.size) frame = requestAnimationFrame(tick);
        };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const trip = trips.find((item) => item.list === entry.target);
                if (entry.isIntersecting) {
                    measure(trip);
                    seen.add(trip);
                } else {
                    seen.delete(trip);
                }
            });
            wake();
        }, { rootMargin: '10% 0px' });
        trips.forEach((trip) => {
            measure(trip);
            draw(trip);
            observer.observe(trip.list);
        });
        window.addEventListener('scroll', wake, { passive: true });
        window.addEventListener('resize', () => {
            trips.forEach(measure);
            trips.forEach(draw);
            wake();
        });
    }

    // 4. I mezzi entrano in scena uno dopo l'altro quando si arriva alle loro foto.
    const fleet = Array.from(document.querySelectorAll('#flotta .fleet-image'));
    if (fleet.length && !calm.matches && 'IntersectionObserver' in window) {
        const garage = new IntersectionObserver((entries) => {
            entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
                entry.target.style.transitionDelay = `${index * 140}ms`;
                entry.target.classList.remove('parked');
                garage.unobserve(entry.target);
            });
        }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
        fleet.forEach((image) => {
            const article = image.closest('article');
            if (article.getBoundingClientRect().top < window.innerHeight) return;
            image.classList.add('parked');
            garage.observe(image);
        });
    }
})();
