// Story presentation layer: travel veils between map and location, and the
// bottom quick-actions dock that collects every floating widget into one
// bar. Motion is decorative only — pointer-events:none, auto-removed, and
// reduced-motion gated in CSS so probes see no behavioral change.

(function () {
    'use strict';

    const storyFX = {
        _lastChapter: null,

        // Travel veil: the place is named out loud before you arrive.
        travel(title, location, epigraph, done) {
            let veil = document.getElementById('travel-veil');
            if (veil && veil.parentNode) veil.remove();
            veil = document.createElement('div');
            veil.id = 'travel-veil';
            veil.setAttribute('aria-hidden', 'true');
            veil.innerHTML =
                '<div class="tdq-travel-inner">' +
                '<div class="tdq-travel-kicker">traveling</div>' +
                '<div class="tdq-travel-title cinzel"></div>' +
                '<div class="tdq-travel-loc"></div>' +
                '<div class="tdq-travel-epi"></div>' +
                '</div>';
            veil.querySelector('.tdq-travel-title').textContent = title || '';
            veil.querySelector('.tdq-travel-loc').textContent = location || '';
            veil.querySelector('.tdq-travel-epi').textContent = epigraph || '';
            document.body.appendChild(veil);
            const show = () => veil.classList.add('is-visible');
            try { requestAnimationFrame(show); } catch (e) { setTimeout(show, 16); }
            setTimeout(() => {
                veil.classList.remove('is-visible');
                setTimeout(() => {
                    if (veil.parentNode) veil.remove();
                    if (typeof done === 'function') done();
                }, 480);
            }, 1150);
        },

        // Bottom dock: every floating control lands in one bar. Widgets
        // create on staggered timers (1.5s–6s), so assembly retries until
        // everything has arrived. Idempotent — reparenting is skipped.
        DOCK_IDS: [
            'faction-panel', 'progression-hud', 'study-guide-btn',
            'ritual-button', 'tdq-i18n-switcher', 'journal-btn',
            'settings-toggle', 'divine-audio-toggle', 'divine-ambient-toggle',
            'devotions-btn', 'satchel-btn'
        ],
        assembleDock() {
            try {
                let dock = document.getElementById('tdq-dock');
                if (!dock) {
                    dock = document.createElement('nav');
                    dock.id = 'tdq-dock';
                    dock.setAttribute('aria-label', 'Quick actions');
                    document.body.appendChild(dock);
                }
                const missing = [];
                this.DOCK_IDS.forEach((id) => {
                    const el = document.getElementById(id);
                    if (!el) { missing.push(id); return; }
                    if (el.parentNode !== dock) dock.appendChild(el);
                });
                return missing;
            } catch (e) { return ['error']; }
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        [3000, 5000, 7000, 9500, 13000].forEach((ms) => {
            setTimeout(() => { try { storyFX.assembleDock(); } catch (e) {} }, ms);
        });
    });

    window.storyFX = storyFX;
})();
