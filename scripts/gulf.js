// Mappa del golfo di Napoli nelle due home: scegli la destinazione e il viaggio si disegna.
// Costa: dati OpenStreetMap semplificati (licenza ODbL, citazione sotto la mappa).
(() => {
    const holder = document.querySelector('.gulf-map');
    const list = document.querySelector('.places');
    if (!holder || !list || !window.itsArt) return;

    const en = document.documentElement.lang === 'en';
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const land = '<path data-land="capri" d="M454 508L453 511L452 517L457 523L456 523L457 524L455 523L451 526L453 526L452 531L454 530L450 537L451 538L455 538L452 543L453 544L451 546L453 546L459 544L460 542L462 543L464 542L465 543L471 539L478 540L478 542L479 541L482 543L484 539L490 537L492 532L494 532L494 533L495 532L502 530L508 531L511 534L515 535L515 537L516 535L515 535L515 533L518 533L521 529L522 530L521 524L524 520L526 521L526 519L528 520L530 516L527 515L528 514L527 509L523 508L518 511L515 515L509 515L505 514L508 515L502 516L499 515L500 513L504 512L498 515L490 510L486 511L480 508L479 509L470 507L454 508Z"/><path data-land="ischia" d="M175 288L176 286L179 287L180 283L183 282L184 285L188 281L187 277L188 275L187 270L181 264L182 258L181 257L181 254L185 252L182 252L178 248L177 239L174 236L171 235L171 234L171 236L168 235L166 233L166 231L164 231L163 229L161 231L162 232L161 235L160 235L157 234L157 232L160 231L162 227L160 230L159 229L157 230L155 229L153 230L148 230L144 226L144 225L142 226L141 223L139 223L129 226L127 225L128 226L126 225L125 223L125 225L122 226L120 226L122 223L126 221L122 222L119 225L110 222L103 221L101 220L102 219L100 218L102 219L101 220L98 219L97 215L96 214L97 211L96 212L94 210L93 212L89 211L89 214L87 214L81 207L80 210L79 209L79 211L75 210L70 214L74 220L78 221L74 235L71 240L67 238L67 240L67 239L70 240L68 242L64 242L66 241L66 237L61 244L63 246L62 248L62 252L66 256L69 264L70 273L69 277L63 279L58 283L60 285L62 285L62 288L64 289L64 291L69 291L70 293L69 295L72 296L75 295L78 301L83 301L83 304L84 305L86 303L87 300L91 303L91 301L92 300L100 299L105 304L105 306L103 308L107 312L108 306L106 306L107 304L107 305L107 301L112 298L124 298L132 300L133 302L135 303L137 301L137 303L140 304L141 301L147 299L152 293L159 290L165 294L171 292L175 299L177 297L177 293L175 288Z"/><path d="M216 235L219 238L225 240L224 235L222 234L222 231L225 227L221 227L218 230L216 235Z"/><path data-land="procida" d="M270 202L266 202L265 199L265 201L264 201L265 201L262 202L263 201L262 201L261 199L266 198L265 197L261 199L260 198L261 201L255 201L260 195L254 201L249 199L247 194L241 196L238 196L238 205L235 207L233 205L233 206L238 210L230 228L227 228L230 232L232 232L234 228L232 227L235 227L234 230L238 231L239 237L242 240L247 241L243 234L242 227L249 224L250 222L254 225L256 225L256 223L253 219L250 218L251 214L255 210L262 207L263 208L262 209L263 209L264 212L266 209L268 209L267 208L269 207L268 204L270 202Z"/><path d="M117 -262L131 -223L135 -209L134 -204L139 -192L139 -187L140 -186L139 -186L144 -187L146 -185L144 -182L145 -182L147 -180L157 -167L176 -148L198 -115L196 -112L203 -120L205 -119L209 -112L208 -112L205 -110L208 -112L204 -119L199 -114L203 -112L203 -108L206 -108L207 -107L231 -70L234 -64L233 -63L230 -68L233 -63L235 -64L236 -63L252 -28L261 -7L275 40L278 57L282 88L280 128L279 130L276 130L278 136L276 139L273 141L275 142L274 143L276 145L273 153L277 157L277 159L273 158L272 163L274 159L277 161L276 160L279 163L273 163L282 166L296 168L303 167L319 170L323 172L322 177L324 176L323 178L325 177L325 180L329 183L330 180L330 173L328 171L329 168L325 170L322 165L320 167L316 164L316 161L319 163L327 158L324 156L323 152L321 152L320 149L322 147L320 148L321 142L319 139L321 132L314 129L314 128L315 128L314 124L311 126L311 125L309 125L309 122L311 117L313 116L315 117L315 112L326 105L348 103L356 106L356 107L357 107L355 110L357 110L357 107L361 108L362 111L360 112L363 112L363 114L361 113L361 116L363 118L361 116L355 117L352 115L356 118L361 117L363 120L368 118L367 120L376 119L385 123L396 122L401 125L400 124L403 124L405 123L411 126L413 129L412 130L416 132L419 140L416 143L422 140L423 141L424 149L421 154L425 151L427 155L430 154L431 157L434 156L433 159L434 155L436 155L438 162L441 162L442 159L442 160L446 158L445 157L449 155L450 156L453 153L454 154L455 154L463 148L463 145L463 147L462 145L462 142L461 139L463 131L467 128L467 125L471 120L471 118L474 116L475 117L477 117L475 117L475 116L476 116L479 113L484 110L479 112L478 110L479 108L480 109L479 108L480 107L481 109L480 107L484 104L491 102L504 103L506 105L509 105L508 107L511 111L512 107L513 106L511 106L511 109L509 106L512 106L514 100L518 99L515 100L514 98L515 97L516 98L517 98L535 101L541 105L537 102L537 100L521 98L517 97L517 95L515 97L514 96L516 95L518 93L524 94L525 93L519 91L521 88L525 89L523 86L525 84L527 87L528 87L528 83L530 83L530 85L530 83L533 83L533 90L530 90L534 89L534 85L537 85L536 89L534 91L535 93L539 90L537 89L538 83L539 83L543 85L540 90L543 91L545 86L548 87L547 91L548 92L549 88L551 89L550 93L552 94L553 90L557 91L558 92L556 96L557 97L559 93L563 96L560 99L567 105L568 104L566 103L570 101L568 99L572 103L574 102L584 111L583 113L585 113L584 112L585 111L591 119L594 119L595 122L598 123L609 135L608 137L605 134L605 136L608 138L609 140L607 140L608 141L614 144L627 159L627 162L635 164L637 175L639 176L637 174L636 169L637 169L640 170L639 173L640 172L644 176L651 181L655 187L662 192L676 210L681 213L683 212L687 214L693 220L699 222L714 223L718 219L724 218L731 221L732 227L738 234L732 227L731 222L732 220L735 219L732 220L735 218L738 222L736 225L745 228L749 234L749 238L750 236L752 236L761 255L760 257L762 257L760 257L763 261L761 263L765 276L767 275L769 275L773 284L775 299L771 304L770 303L768 304L770 304L772 306L770 308L767 305L770 308L768 310L767 311L766 310L767 311L766 313L763 312L762 310L763 309L762 310L765 301L761 309L758 310L758 308L754 311L753 313L748 313L744 317L740 317L735 319L727 326L724 330L723 334L721 335L722 341L719 344L716 350L714 352L713 351L714 349L711 351L706 357L703 358L704 359L702 360L701 360L702 357L699 360L693 359L686 365L692 374L690 379L688 380L687 378L690 383L687 384L687 385L684 389L685 389L685 390L683 390L684 391L683 392L682 392L682 389L682 393L679 393L679 389L679 393L671 395L667 401L656 407L654 406L654 405L657 403L654 404L648 408L645 407L644 408L644 407L642 408L641 408L642 407L641 408L627 398L626 399L624 400L626 405L623 405L622 409L619 410L619 408L616 410L613 408L612 411L616 422L614 423L615 425L609 435L607 437L607 436L606 438L605 437L607 435L602 439L603 444L600 444L601 447L603 448L601 448L603 450L601 450L600 453L596 454L600 455L600 458L599 458L599 461L596 461L597 464L594 465L594 467L591 468L599 470L598 474L596 473L595 475L593 479L594 485L596 488L595 494L596 496L601 494L602 491L610 484L610 485L614 484L615 486L612 488L614 489L612 491L611 495L615 494L617 491L620 491L621 489L620 486L622 480L632 475L635 475L636 477L641 475L642 473L640 472L644 469L649 468L655 465L655 463L660 462L660 460L661 462L664 462L671 458L679 456L684 451L689 452L691 450L693 444L695 444L697 441L701 439L703 434L706 434L709 433L709 432L716 430L717 432L725 431L729 426L736 424L740 421L744 422L747 420L753 424L755 422L760 420L767 414L772 413L773 411L780 409L789 409L795 414L798 415L799 416L803 416L809 421L816 425L818 428L818 433L820 435L822 434L821 436L826 438L828 437L827 439L829 439L833 435L839 433L839 430L844 429L844 428L845 429L847 428L848 429L850 428L857 429L857 428L858 429L864 427L866 429L867 427L869 427L871 429L874 426L878 429L877 433L882 429L882 423L886 420L888 421L888 418L892 415L891 413L900 409L904 403L909 404L906 402L909 400L911 400L911 401L911 400L913 401L914 399L917 401L917 398L924 394L925 391L930 387L932 381L939 376L949 379L948 378L948 376L953 377L961 381L963 384L964 385L966 383L969 387L971 386L975 388L979 387L981 388L978 390L984 391L985 394L989 393L991 396L994 396L994 398L1000 400L1006 399L1009 400L1013 398L1014 400L1015 397L1015 395L1019 394L1018 393L1019 390L1021 388L1021 384L1028 382L1025 383L1024 382L1025 381L1100 381L1100 -262Z"/>';
    const road = [[558, 23], [548, 48], [536, 70], [518, 94]];
    const trips = {
        ischia: [road, [[518, 94], [500, 130], [440, 178], [340, 236], [255, 262], [196, 246], [164, 231]]],
        procida: [road, [[518, 94], [500, 130], [440, 172], [350, 186], [290, 190], [257, 200]]],
        capri: [road, [[518, 94], [512, 150], [500, 300], [494, 430], [499, 511]]],
        costiera: [[[558, 23], [600, 70], [650, 150], [722, 196], [798, 244], [856, 300], [886, 350], [911, 397]]],
    };
    const smooth = (points) => {
        const out = [];
        for (let i = 0; i < points.length - 1; i += 1) {
            const [a, b, c, d] = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]];
            for (let s = 0; s < 12; s += 1) {
                const t = s / 12;
                out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
            }
        }
        return out.concat([points[points.length - 1]]);
    };
    const line = (points) => (points.length ? `M${points.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}` : '');
    const places = Array.from(list.children);

    holder.innerHTML = `<svg viewBox="36 -14 954 596" aria-hidden="true"><g class="gulf-land">${land}</g>`
        + '<path class="gulf-road"/><path class="gulf-sea"/>'
        + '<circle class="gulf-stop" cx="558" cy="23" r="6"/><circle class="gulf-stop" cx="518" cy="94" r="6"/><circle class="gulf-stop" cx="362" cy="115" r="6"/><circle class="gulf-end" r="9"/>'
        + `<g class="gulf-names"><text x="576" y="30">${en ? 'Naples airport' : 'Aeroporto di Napoli'}</text><text x="534" y="112">${en ? 'Naples port' : 'Porto di Napoli'}</text><text x="362" y="94" text-anchor="middle">Pozzuoli</text></g>`
        + `<g class="gulf-names gulf-places"><text data-to="ischia" x="122" y="338" text-anchor="middle">Ischia</text><text data-to="procida" x="282" y="304" text-anchor="middle">Procida</text><text data-to="capri" x="470" y="568" text-anchor="middle">Capri</text><text data-to="costiera" x="976" y="466" text-anchor="end">${en ? 'Amalfi Coast' : 'Costiera Amalfitana'}</text></g>`
        + `<g class="gulf-rider"><g>${window.itsArt.car}${window.itsArt.boat}</g></g></svg>`
        + `<p>${en ? 'Map data' : 'Dati mappa'} © <a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">OpenStreetMap</a></p>`;
    const [roadPath, seaPath, end, rider] = ['.gulf-road', '.gulf-sea', '.gulf-end', '.gulf-rider'].map((name) => holder.querySelector(name));
    const [car, boat] = rider.querySelectorAll('svg');
    car.setAttribute('x', -28);
    car.setAttribute('y', -36);
    boat.setAttribute('x', -32);
    boat.setAttribute('y', -40);
    let frame = 0;

    const go = (name, animate) => {
        const legs = trips[name].map(smooth);
        const total = legs.reduce((sum, leg) => sum + leg.length - 1, 0);
        const goal = legs[legs.length - 1][legs[legs.length - 1].length - 1];
        const start = performance.now();
        cancelAnimationFrame(frame);
        places.forEach((place) => {
            const on = place.dataset.place === name;
            place.classList.toggle('is-on', on);
            place.querySelector('button').setAttribute('aria-expanded', String(on));
        });
        holder.querySelectorAll('[data-land], [data-to]').forEach((item) => item.classList.toggle('is-on', (item.dataset.land || item.dataset.to) === name));
        end.setAttribute('cx', goal[0]);
        end.setAttribute('cy', goal[1]);
        end.classList.remove('arrived');
        const step = (time) => {
            const part = animate ? Math.min(1, Math.max(0, (time - start) / 2400)) : 1;
            const span = (part < 0.5 ? 2 * part * part : 1 - ((-2 * part + 2) ** 2) / 2) * total;
            const atSea = legs.length > 1 && span > legs[0].length - 1;
            const leg = atSea ? legs[1] : legs[0];
            const inside = atSea ? span - (legs[0].length - 1) : span;
            const index = Math.min(leg.length - 2, Math.floor(inside));
            const [a, b] = [leg[index], leg[index + 1]];
            const here = [0, 1].map((k) => a[k] + (b[k] - a[k]) * (inside - index));
            const drawn = leg.slice(0, index + 1).concat([here]);
            roadPath.setAttribute('d', line(atSea ? legs[0] : drawn));
            seaPath.setAttribute('d', atSea ? line(drawn) : '');
            rider.classList.toggle('at-sea', atSea);
            rider.setAttribute('transform', `translate(${here[0].toFixed(1)} ${here[1].toFixed(1)})`);
            rider.firstChild.style.setProperty('--face', b[0] < a[0] - 0.05 ? -1 : 1);
            if (part < 1) frame = requestAnimationFrame(step);
            else end.classList.add('arrived');
        };
        step(start);
    };

    places.forEach((place) => {
        const title = place.querySelector('h3');
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = title.textContent;
        title.replaceChildren(button);
        button.addEventListener('click', () => go(place.dataset.place, !calm.matches));
    });
    holder.addEventListener('click', (event) => {
        const target = event.target.closest('[data-land], [data-to]');
        if (target) go(target.dataset.land || target.dataset.to, !calm.matches);
    });
    list.classList.add('live');
    holder.classList.add('live');
    go('ischia', false);

    // La prima volta che la mappa entra nello schermo il viaggio per Ischia parte da solo.
    if (!calm.matches && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            if (places[0].classList.contains('is-on')) go('ischia', true);
        }, { threshold: 0.45 });
        observer.observe(holder);
    }
})();
