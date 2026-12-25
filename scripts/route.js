// Il viaggio lungo la linea delle tappe: auto su strada, aliscafo via mare, arrivo in hotel.
// Segue lo scorrimento della pagina e si ferma con lui. Con "riduci movimento" la linea resta fissa.
(() => {
    const list = document.querySelector('.route .stops');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!list || calm.matches || !('IntersectionObserver' in window)) return;

    const stops = Array.from(list.children);
    const legs = stops.length - 1;
    const clamp = (value) => Math.min(1, Math.max(0, value));
    const rider = document.createElement('li');
    rider.className = 'rider';
    rider.setAttribute('aria-hidden', 'true');
    rider.innerHTML = '<span class="rider-turn">'
        + '<svg class="rider-car" viewBox="0 0 56 28"><path fill="#1e3a8a" d="M3 21v-6c0-2 1-3 3-3.400l8-1.600 7-6C22.500 2.700 24 2 26 2h9c2 0 3.600.700 5 2l6.500 6 5 1.500c2 .6 3.500 2.300 3.500 4.500v5c0 .600-.400 1-1 1H4c-.600 0-1-.400-1-1z"/><path fill="#f5f7fa" d="M18.500 10.500 24 5.800c.600-.500 1.300-.800 2-.800h3v5.500zM32 5h3c1.200 0 2.200.400 3 1.200l4.300 4.300H32z"/><circle cx="15" cy="22" r="5" fill="#13213c"/><circle cx="43" cy="22" r="5" fill="#13213c"/><circle cx="15" cy="22" r="2" fill="#f5f7fa"/><circle cx="43" cy="22" r="2" fill="#f5f7fa"/></svg>'
        + '<svg class="rider-boat" viewBox="0 0 64 28"><path fill="#1e3a8a" d="M4 14h56c-2 5-6 8-12 8H10c-3.500 0-6-3-6-8z"/><path fill="#1e3a8a" d="M10 12.500V8c0-1.700 1.300-3 3-3h7l1.500-3H26l-.500 3H38c4 0 8 3 11 7.500z"/><path fill="#f5f7fa" d="M14 8h4v2.500h-4zM21 8h4v2.500h-4zM28 8h4v2.500h-4zM35 8h3c1.500 0 3 1 4.200 2.500H35z"/><path fill="#facc15" d="M8 16.500h48.500l-1.200 1.500H8.600z"/><path stroke="#1e3a8a" stroke-width="2" d="m16 22-2 5m30-5 2 5M10 27h10m22 0h10"/></svg>'
        + '</span>';
    list.append(rider);
    list.classList.add('ride');

    let points = [];
    let vertical = false;
    let current = 0;
    let leg = -1;
    let facing = 1;
    let frame = 0;
    let last = 0;
    let visible = false;

    const measure = () => {
        vertical = window.matchMedia('(max-width: 1023px)').matches;
        points = stops.map((stop) => (vertical ? stop.offsetTop + 14 : stop.offsetLeft + 8));
    };
    const target = () => {
        const box = list.getBoundingClientRect();
        const view = window.innerHeight;
        return vertical
            ? clamp((view * 0.55 - box.top - points[0]) / (points[legs] - points[0]))
            : clamp((view * 0.86 - box.top) / (view * 0.56));
    };
    const pop = (element) => {
        element.classList.remove('pop');
        void element.offsetWidth;
        element.classList.add('pop');
    };
    const draw = (speed) => {
        const span = current * legs;
        const now = Math.min(legs - 1, Math.floor(span));
        const part = span - now;
        const at = points[now] + (points[now + 1] - points[now]) * part;
        const sea = stops[now].classList.contains('by-sea');
        // Le onde dipendono dalla posizione: se la pagina e' ferma, e' fermo anche l'aliscafo.
        const wave = sea ? Math.sin(part * Math.PI) * Math.sin(part * 26) : 0;
        const tilt = vertical ? 0 : wave * 3 - Math.max(-5, Math.min(5, speed * 9));

        if (Math.abs(speed) > 0.02) facing = speed > 0 ? 1 : -1;
        rider.style.transform = vertical
            ? `translate(${wave * 2}px, ${at}px)`
            : `translate(${at}px, ${wave * 2}px)`;
        rider.firstChild.style.transform = `scaleX(${facing}) rotate(${tilt}deg)`;
        stops.forEach((stop, index) => {
            stop.style.setProperty('--done', `${clamp(span - index) * 100}%`);
            const reached = span >= index - 0.001;
            if (reached && !stop.classList.contains('reached') && leg !== -1) pop(stop);
            stop.classList.toggle('reached', reached);
        });
        if (now !== leg) {
            rider.classList.toggle('at-sea', sea);
            if (leg !== -1) pop(rider);
            leg = now;
        }
    };
    const tick = (time) => {
        // Il primo fotogramma puo' avere un orario precedente a wake(): il passo non deve mai essere negativo.
        const step = Math.min(0.05, Math.max(0.004, (time - last) / 1000));
        const goal = target();
        const before = current;
        last = time;
        current = clamp(current + (goal - current) * (1 - Math.exp(-step * 7)));
        if (Math.abs(goal - current) < 0.0006) current = goal;
        draw((current - before) / step);
        frame = visible && current !== goal ? requestAnimationFrame(tick) : 0;
        if (!frame) draw(0);
    };
    const wake = () => {
        if (frame || !visible) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    };

    measure();
    draw(0);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        wake();
    }, { rootMargin: '15% 0px' }).observe(list);
    window.addEventListener('scroll', wake, { passive: true });
    new ResizeObserver(() => {
        measure();
        draw(0);
        wake();
    }).observe(list);
})();
