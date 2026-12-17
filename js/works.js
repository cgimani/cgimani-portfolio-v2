/* ═══════════════════════════════════════════════════════════
   CGIMANI — BILINGUAL ARCHIVE PAGE BEHAVIOUR
   Renders all 11 real projects, filters (ALL / VFX / WEB / ARCH),
   and launches native MP4 lightbox or live project URL
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const DATA = window.SITE_DATA;
  const I18N = window.CGIMANI_I18N;
  const VIDEO = window.CGIMANI_VIDEO;
  if (!DATA || !I18N) return;

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const grid = $('#grid');
  const filterButtons = $$('.filter');
  const showing = $('#arc-showing');
  let activeFilter = 'all';

  const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

  function renderGrid(lang) {
    if (!grid) return;
    const items = DATA.projects.filter(
      (p) => activeFilter === 'all' || (p.cats && p.cats.includes(activeFilter))
    );

    if (showing) showing.textContent = String(items.length);

    grid.innerHTML = items
      .map((p, idx) => {
        const copy = p[lang];
        const num = String(idx + 1).padStart(2, '0');
        const isVideo = Boolean(p.video);
        const catLabel = p.cats.includes('vfx')
          ? 'CGI / VFX'
          : p.cats.includes('web')
            ? 'WEB & 3D'
            : 'ARCH & B2B';

        return `
          <article class="arc-card in" data-pid="${p.id}" data-cursor="${isVideo ? 'PLAY' : p.url ? 'OPEN' : 'VIEW'}" tabindex="0" role="button" aria-label="${copy.title}">
            <div class="arc-media">
              <img src="${p.poster}" alt="${copy.title}" loading="${idx < 3 ? 'eager' : 'lazy'}" decoding="async" onerror="this.onerror=null;this.src='${p.fallbackImg || p.poster}'">
              <div class="arc-veil"></div>
              <span class="arc-num">${num}</span>
              <span class="arc-cat">${catLabel}</span>
              ${isVideo ? `<span class="arc-play">${PLAY_SVG}</span>` : ''}
            </div>
            <div class="arc-body">
              <h2 class="arc-name">${copy.title}</h2>
              <p class="arc-desc">${copy.desc}</p>
              <div class="arc-foot">
                <span class="arc-year">${p.year}</span>
                <span>${copy.tags.join(' · ')}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    $$('.arc-card', grid).forEach((card) => {
      const p = DATA.projects.find((item) => item.id === card.dataset.pid);
      if (!p) return;
      const activate = () => {
        if (p.video && VIDEO) {
          VIDEO.open({
            video: p.video,
            poster: p.poster,
            youtubeId: p.youtubeId,
            ratio: p.ratio,
            title: p[I18N.getLang()].title
          });
        } else if (p.url) {
          window.open(p.url, '_blank', 'noopener,noreferrer');
        }
      };
      if (p.video && window.CGIMANI_HOVER_VIDEO) {
        window.CGIMANI_HOVER_VIDEO(card, card.querySelector('.arc-media'), p.video);
      }
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGrid(I18N.getLang());
    });
  });

  I18N.onChange(renderGrid);
  renderGrid(I18N.getLang());

  $$('.footer-top').forEach((el) =>
    el.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    })
  );
})();
