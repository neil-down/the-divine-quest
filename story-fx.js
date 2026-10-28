// Story presentation layer: travel veils between map and location, chapter
// title banners, and prose timing. Motion is decorative only — every effect
// is pointer-events:none, auto-removed, and reduced-motion gated in CSS so
// probes and preferences see no behavioral change.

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

        // Chapter title chip: slides in from the top on chapter change,
        // fades on its own. Never intercepts pointers.
        banner(chapterIndex, title) {
            const old = document.getElementById('tdq-chapter-banner');
            if (old && old.parentNode) old.remove();
            const el = document.createElement('div');
            el.id = 'tdq-chapter-banner';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML =
                '<span class="tdq-banner-kicker">Chapter ' + (Number(chapterIndex) + 1) + '</span>' +
                '<span class="tdq-banner-title cinzel"></span>';
            el.querySelector('.tdq-banner-title').textContent = title || '';
            document.body.appendChild(el);
            const show = () => el.classList.add('is-visible');
            try { requestAnimationFrame(show); } catch (e) { setTimeout(show, 16); }
            setTimeout(() => {
                el.classList.remove('is-visible');
                setTimeout(() => { if (el.parentNode) el.remove(); }, 520);
            }, 1700);
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        document.addEventListener('chapterChanged', (e) => {
            try {
                const d = (e && e.detail) || {};
                const g = window.game;
                const ch = g && Array.isArray(g.storyChapters) ? g.storyChapters[d.chapter] : null;
                if (storyFX._lastChapter !== d.chapter) {
                    storyFX.banner(d.chapter, ch && ch.title ? ch.title : '');
                }
                storyFX._lastChapter = d.chapter;
            } catch (err) {}
        });
    });

    window.storyFX = storyFX;
})();
