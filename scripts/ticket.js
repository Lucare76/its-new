// Il biglietto del viaggio: prende forma mentre si compila il preventivo e riceve il timbro all'invio.
// Computer: al secondo passo prende il posto del titolo, accanto al modulo. Telefono: sta sopra il pulsante di invio.
// Ripete quello che c'e' gia' nel modulo, quindi e' nascosto ai lettori di schermo. Caricare dopo effects.js.
(() => {
    const form = document.getElementById('hero-booking-form');
    const submit = document.getElementById('hero-booking-submit');
    const inner = form && form.closest('.hero-inner');
    if (!inner || !submit || !window.itsArt) return;

    const en = document.documentElement.lang === 'en';
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const say = (it, english) => (en ? english : it);
    const get = (name) => form.querySelector(`[name="hero-${name}"]`);
    const value = (name) => (get(name)?.value || '').trim();
    const date = (iso, options) => (/^\d{4}-\d{2}-\d{2}$/.test(iso)
        ? new Date(`${iso}T12:00:00Z`).toLocaleDateString(en ? 'en-GB' : 'it-IT', { timeZone: 'UTC', ...options })
        : '');
    const wide = window.matchMedia('(min-width: 1024px)');
    const day = () => (wide.matches ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });

    // Il golfo: Vesuvio e Napoli a sinistra, mare, Castello ed Epomeo a destra.
    const lamps = [[36, 118], [52, 112], [70, 119], [88, 114], [104, 120], [126, 116], [486, 98], [496, 90], [508, 95], [518, 86], [566, 119], [580, 114], [596, 120], [612, 116], [628, 121]];
    const scene = '<svg class="tk-scene" viewBox="0 0 640 176"><g class="tk-land">'
        + '<path class="tk-sky" d="M0 0h640v132H0z"/><path class="tk-sky tk-dusk" d="M0 0h640v132H0z"/><path class="tk-sky tk-night" d="M0 0h640v132H0z"/>'
        + '<g class="tk-stars">' + [[60, 22], [128, 40], [205, 18], [262, 52], [318, 26], [372, 44], [430, 16], [486, 36], [560, 20], [606, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.300"/>`).join('') + '</g>'
        + '<circle class="tk-sun" cx="330" cy="58" r="17"/>'
        + '<path class="tk-far" d="M0 132V92l28-8 30-20 26-22 14-9 9 5 8-3 13 7 28 27 34 25 42 20 34 18z"/>'
        + '<path class="tk-far" d="M524 132l28-18 26-24 24-15 18-7 20 5v59z"/>'
        + '<path class="tk-near" d="M0 134v-20h12v-8h16v5h14v-12h16v10h12v-6h18v8h12v-9h14v13h14v-6h16v11h16v14z"/>'
        + '<path class="tk-near" d="M456 134l5-8 6-3 3-11 6-6 2-10 7-5v-8h6v-4h7v-7h5v4h4v-7c0-5 3-8 7-9v-4h2v4c4 1 7 4 7 9v7h5v-4h5v7h6v6l5 4 3 10 6 7 3 12 7 5 4 6h60v-11h12v5h10v-9h14v17z"/>'
        + `<g class="tk-lamps">${lamps.map(([x, y]) => `<path d="M${x} ${y}h2.600v3.400h-2.600z"/>`).join('')}</g>`
        + '<path class="tk-sea" d="M0 132h640v44H0z"/><path class="tk-quay" d="M0 132h176l10 10H0zM548 132h92v10h-98z"/><path class="tk-ground" d="M0 132h640v14H0z"/>'
        + '<path class="tk-wave" d="M210 158h34m18 8h22m40-6h40m30 9h26m24-11h30"/></g>'
        + `<g class="tk-mover"><g class="tk-car">${window.itsArt.car}</g><g class="tk-boat">${window.itsArt.boat}</g></g></svg>`;
    const field = (label, name) => `<div><dt>${label}</dt><dd data-t="${name}"></dd></div>`;

    const ticket = document.createElement('div');
    ticket.className = 'ticket';
    ticket.setAttribute('aria-hidden', 'true');
    ticket.hidden = true;
    ticket.innerHTML = `<div class="tk-paper"><div class="tk-front"><div class="tk-main">${scene}`
        + `<div class="tk-route"><div><small>${say('Da', 'From')}</small><b data-t="from"></b></div><svg class="tk-arrow" viewBox="0 0 28 12"><path d="M0 6h26M21 1l5 5-5 5"/></svg><div><small>${say('A', 'To')}</small><b data-t="to"></b></div></div>`
        + `<dl>${field(say('Passeggero', 'Passenger'), 'name')}${field(say('Data', 'Date'), 'date')}${field(say('Ora', 'Time'), 'time')}</dl></div>`
        + `<div class="tk-stub"><img src="${en ? '../' : ''}assets/logo-nav-lossless.png" alt=""><div class="tk-people"><strong data-t="people"></strong><span data-t="unit"></span></div><div class="tk-code"><i></i></div><small data-t="state"></small></div></div>`
        + `<div class="tk-fold"><div><div class="tk-back"><svg class="tk-arrow" viewBox="0 0 28 12"><path d="M28 6H2M7 1 2 6l5 5"/></svg><div><small>${say('Ritorno', 'Return')}</small><b data-t="back"></b></div><div><small>${say('Ora', 'Time')}</small><b data-t="backtime"></b></div></div></div></div></div>`;
    const slots = {};
    ticket.querySelectorAll('[data-t]').forEach((slot) => { slots[slot.dataset.t] = slot; });

    const print = (name, text) => {
        const slot = slots[name];
        const next = text || '···';
        if (slot.textContent === next) return;
        slot.textContent = next;
        slot.classList.toggle('is-empty', !text);
        slot.classList.remove('is-new');
        if (text && !ticket.hidden) {
            void slot.offsetWidth; // fa ripartire l'animazione
            slot.classList.add('is-new');
        }
    };

    const update = () => {
        const code = get('service')?.selectedOptions[0]?.dataset.code || '';
        const kind = code === 'other' ? 'arrival' : form.querySelector('[name="hero-trip"]:checked')?.value || 'arrival';
        const port = get('arrival');
        const away = { airport: say('Aeroporto di Napoli', 'Naples Airport'), station: say('Napoli Centrale', 'Naples Central') }[code]
            || (code === 'port' ? (port && port.selectedIndex > 0 && port.selectedIndex < 4 ? value('arrival') : say('Porto di Ischia', 'Ischia port')) : say('Napoli', 'Naples'));
        const hotel = value('route') || 'Ischia';
        const back = kind === 'departure';
        const round = kind === 'round_trip';
        const people = value('people').replace(/\s.*$/, '');
        print('from', back ? hotel : away);
        print('to', back ? away : hotel);
        print('name', value('name'));
        print('date', date(value('date'), day()));
        print('time', value('time'));
        print('people', people);
        print('unit', people === '1' ? say('persona', 'person') : say('persone', 'people'));
        slots.state.textContent = ''; // il numero della richiesta compare solo dopo l'invio
        print('back', round ? date(value('return-date'), day()) : '');
        print('backtime', round ? value('return-time') : '');
        // Il cielo segue l'orario del viaggio.
        const hour = value('time') ? Number(value('time').slice(0, 2)) : 11;
        ticket.dataset.sky = hour >= 20 || hour < 5 ? 'night' : hour >= 17 || hour < 7 ? 'dusk' : 'day';
        // A ogni risposta il mezzo avanza: auto fino al porto, mare, e auto sull'isola.
        const steps = ['name', 'phone', 'date', 'service', 'route', 'people', 'email'].concat(round ? ['return-date'] : []);
        const done = steps.filter((name) => value(name)).length / steps.length;
        move(done, code === 'port');
        ticket.classList.toggle('has-return', round);
        ticket.classList.toggle('is-back', back);
        ticket.classList.toggle('on-island', code === 'port');
    };
    const move = (done, island) => {
        const x = 24 + done * 552;
        ticket.style.setProperty('--x', `${x.toFixed(1)}px`);
        ticket.style.setProperty('--done', done.toFixed(3));
        ticket.classList.toggle('at-sea', !island && x > 150 && x < 520);
    };

    const side = document.createElement('div');
    side.className = 'ticket-side';
    inner.append(side);
    let sent = false;
    const place = () => {
        if (wide.matches) side.append(ticket);
        else if (!sent) submit.before(ticket);
    };
    const open = () => {
        const show = sent || form.dataset.expanded === 'true';
        if (show && ticket.hidden) update();
        ticket.hidden = !show;
        inner.classList.toggle('has-ticket', show);
    };
    place();
    wide.addEventListener('change', () => { place(); if (!sent) update(); });
    new MutationObserver(open).observe(form, { attributes: true, attributeFilter: ['data-expanded'] });
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    update();
    open();

    // Con il mouse il biglietto si inclina appena, come tenuto in mano.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !calm.matches) {
        const paper = ticket.firstElementChild;
        ticket.addEventListener('pointermove', (event) => {
            const box = ticket.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width - 0.5;
            const y = (event.clientY - box.top) / box.height - 0.5;
            paper.style.transform = `perspective(1100px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
        });
        ticket.addEventListener('pointerleave', () => { paper.style.transform = ''; });
    }

    document.addEventListener('its:sent', ({ detail }) => {
        if (detail.form !== form) return;
        const panel = form.parentElement.querySelector('.sent');
        if (!panel) return;
        sent = true;
        print('state', detail.reference);
        move(1, false);
        ticket.classList.add('is-stamped');
        const stamp = document.createElement('span');
        stamp.className = 'tk-stamp';
        stamp.textContent = say('Richiesta inviata', 'Request sent');
        ticket.querySelector('.tk-front').append(stamp);
        // La conferma e' il biglietto timbrato: sul telefono prende il posto del disegno, sul computer gli sta accanto.
        if (wide.matches) panel.querySelector('.sent-sea').remove();
        else panel.querySelector('.sent-sea').replaceWith(ticket);
        open();
        panel.querySelector('button').addEventListener('click', () => {
            sent = false;
            stamp.remove();
            ticket.classList.remove('is-stamped');
            place();
            update();
            open();
        });
    });
})();
