/* ═══════════════════════════════════════════════════════════
   CGIMANI — SHARED BEHAVIOUR + BILINGUAL FA/EN ENGINE
   nav shrink + height sync, mobile menu, contrast-aware cursor,
   clock, and FA (RTL) / EN (LTR) state manager
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const isTouch = window.matchMedia('(hover:none), (pointer:coarse)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  /* ── 0. LENIS SMOOTH SCROLL + GSAP TICKER SYNC + SCROLL PROGRESS ── */
  let lenis = null;
  const progressBar = $('#scroll-progress');

  const updateProgress = () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressBar.style.transform = `scaleX(${p})`;
  };

  if (!reduceMotion && !isTouch && typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95
    });

    lenis.on('scroll', () => {
      updateProgress();
      if (window.ScrollTrigger) window.ScrollTrigger.update();
    });

    if (typeof window.gsap !== 'undefined') {
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      })(performance.now());
    }

    // Smooth anchor glide via Lenis
    document.addEventListener('click', (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      const hash = a.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -20, duration: 1.15 });
    });
  } else {
    window.addEventListener('scroll', updateProgress, { passive: true });
  }
  updateProgress();
  window.CGIMANI_LENIS = lenis;

  /* ── LIVE HOVER VIDEO PREVIEW HELPER (DESKTOP) ── */
  window.CGIMANI_HOVER_VIDEO = function attachHoverPreview(card, mediaEl, videoSrc) {
    if (isTouch || reduceMotion || !card || !mediaEl || !videoSrc) return;
    let vid = null;
    let timer = null;

    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || window.innerWidth <= 960) return;
      timer = setTimeout(() => {
        if (!vid) {
          vid = document.createElement('video');
          vid.className = 'hover-preview-vid';
          vid.src = videoSrc;
          vid.muted = true;
          vid.loop = true;
          vid.playsInline = true;
          vid.preload = 'metadata';
          mediaEl.appendChild(vid);
        }
        const playPromise = vid.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(() => vid && vid.classList.add('is-playing')).catch(() => {});
        } else {
          vid.classList.add('is-playing');
        }
      }, 140);
    });

    card.addEventListener('pointerleave', () => {
      clearTimeout(timer);
      if (vid) {
        vid.classList.remove('is-playing');
        vid.pause();
      }
    });
  };

  /* ── PRINT / SAVE RESUME (PDF) ── */
  const printBtn = $('#print-cv');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  /* ── 1. BILINGUAL LANGUAGE MANAGER (FA / EN) ── */
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  let lang =
    urlLang === 'en' || urlLang === 'fa'
      ? urlLang
      : (() => {
          try {
            return localStorage.getItem('cgimani_lang') || 'fa';
          } catch (_) {
            return 'fa';
          }
        })();

  const listeners = [];

  function getByPath(obj, path) {
    return path.split('.').reduce((acc, k) => (acc ? acc[k] : undefined), obj);
  }

  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'fa';
    try {
      localStorage.setItem('cgimani_lang', lang);
    } catch (_) {}

    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'fa' ? 'rtl' : 'ltr';

    const DATA = window.SITE_DATA;
    if (DATA) {
      const isArchive = document.body.classList.contains('archive-page');
      document.title = isArchive ? DATA.meta[lang].worksTitle : DATA.meta[lang].indexTitle;
      const desc = $('meta[name="description"]');
      if (desc) desc.setAttribute('content', DATA.meta[lang].desc);

      $$('[data-t]').forEach((el) => {
        const val = getByPath(DATA.i18n[lang], el.dataset.t);
        if (typeof val === 'string') el.innerHTML = val;
      });
    }

    $$('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    listeners.forEach((fn) => fn(lang));
  }

  $$('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  });

  window.CGIMANI_I18N = {
    getLang: () => lang,
    setLang: applyLang,
    onChange: (fn) => listeners.push(fn)
  };

  /* ── 2. NAV SHRINK + REAL-TIME HEIGHT SYNC ── */
  const nav = $('#nav');
  if (nav) {
    const syncNavHeight = () => {
      const h = Math.round(nav.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty('--nav-h', h + 'px');
    };

    const onScroll = () => {
      nav.classList.toggle('shrink', window.scrollY > 60);
      syncNavHeight();
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', syncNavHeight, { passive: true });
    nav.addEventListener('transitionend', syncNavHeight);

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(syncNavHeight);
      try {
        ro.observe(nav, { box: 'border-box' });
      } catch (_) {
        ro.observe(nav);
      }
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncNavHeight);
    }
  }

  /* ── 3. MOBILE MENU (ACCESSIBLE) ── */
  const burger = $('.nav-burger');
  const mobileMenu = $('#mobile-menu');

  function setMenuOpen(open) {
    if (!burger || !mobileMenu) return;
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('locked', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => setMenuOpen(!burger.classList.contains('open')));
    $$('.mm-link').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        setMenuOpen(false);
        burger.focus();
      }
    });
  }

  /* ── 4. CUSTOM CURSOR (DESKTOP MOUSE-ONLY, CONTRAST-AWARE) ── */
  const dot = $('.cursor-dot');
  const ring = $('.cursor-ring');
  const ringLabel = $('.cursor-label');

  if (dot && ring && !isTouch) {
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let active = false;

    const interactiveSel = '[data-cursor], a, button, .arc-card';
    const redBgSel = '.btn-primary, .filter.active, .lang-btn.active';

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || window.innerWidth <= 960) return;
      mx = e.clientX;
      my = e.clientY;
      if (!active) {
        active = true;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }
    });

    document.addEventListener('pointerleave', () => {
      active = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });

    (function follow() {
      if (active) {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
        ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      }
      requestAnimationFrame(follow);
    })();

    const updateCursorForTarget = (target) => {
      const el = target && target.closest ? target.closest(interactiveSel) : null;
      if (!el) {
        ring.classList.remove('grow', 'invert');
        if (ringLabel) ringLabel.textContent = '';
        return;
      }

      const isRedBg = Boolean(el.matches(redBgSel) || el.closest(redBgSel));
      const label =
        el.dataset.cursor || (el.classList.contains('arc-card') ? 'PLAY' : '');

      ring.classList.add('grow');
      ring.classList.toggle('invert', isRedBg || !label);
      if (ringLabel) ringLabel.textContent = label;
    };

    document.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse' || window.innerWidth <= 960) return;
      updateCursorForTarget(e.target);
    });

    document.addEventListener('pointerout', (e) => {
      if (e.pointerType !== 'mouse') return;
      updateCursorForTarget(e.relatedTarget);
    });

    document.addEventListener('click', (e) => {
      if (!active) return;
      setTimeout(() => updateCursorForTarget(e.target), 0);
    });
  }

  /* ── 5. LOCAL CLOCK ── */
  const clockEl = $('#clock');
  if (clockEl) {
    const tick = () => {
      const d = new Date();
      const p = (n) => String(n).padStart(2, '0');
      clockEl.textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  // Apply initial language right away
  applyLang(lang);
})();
