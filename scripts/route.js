// Il viaggio lungo la linea delle tappe: auto su strada, aliscafo via mare, arrivo in hotel.
// Segue lo scorrimento della pagina e si ferma con lui. Con "riduci movimento" la linea resta fissa.
(() => {
    const list = document.querySelector('.route .stops');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!list || !window.itsArt || calm.matches || !('IntersectionObserver' in window)) return;

    const stops = Array.from(list.children);
    const legs = stops.length - 1;
    const clamp = (value) => Math.min(1, Math.max(0, value));
    const rider = document.createElement('li');
    rider.className = 'rider';
    rider.setAttribute('aria-hidden', 'true');
    rider.innerHTML = `<span class="rider-turn">${window.itsArt.car}${window.itsArt.boat}</span>`;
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
