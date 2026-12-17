/* ═══════════════════════════════════════════════════════════
   CGIMANI — CINEMATIC NATIVE MP4 VIDEO LIGHTBOX
   Plays local downloaded .mp4 videos directly (zero VPN needed!)
   with YouTube link fallback, vertical 9/16 mode, and focus trap.
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  const vmodal = $('#video-modal');
  const vwrap = $('#vmodal-video');
  const vtitle = $('#vmodal-title');
  const vlink = $('#vmodal-link');
  const vframe = vmodal && vmodal.querySelector('.vmodal-frame');
  const vclose = vmodal && vmodal.querySelector('.vmodal-close');

  let vOpen = false;
  let lastFocus = null;

  function openVideo({ video, poster, youtubeId, ratio, title }) {
    if (!vmodal || !vwrap || !video) return;
    lastFocus = document.activeElement;

    if (vtitle) vtitle.textContent = title || 'VIDEO';
    if (vlink) {
      if (youtubeId) {
        vlink.href = 'https://www.youtube.com/watch?v=' + youtubeId;
        vlink.style.display = 'inline-block';
      } else {
        vlink.style.display = 'none';
      }
    }
    if (vframe) vframe.classList.toggle('vertical', ratio === '9/16');

    vwrap.innerHTML = '';
    const el = document.createElement('video');
    el.src = video;
    if (poster) el.poster = poster;
    el.controls = true;
    el.autoplay = true;
    el.playsInline = true;
    el.preload = 'metadata';
    vwrap.appendChild(el);

    vmodal.classList.add('open');
    vmodal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('vmodal-open');
    if (window.CGIMANI_LENIS) window.CGIMANI_LENIS.stop();
    vOpen = true;

    if (vclose) setTimeout(() => vclose.focus({ preventScroll: true }), 100);
  }

  function closeVideo() {
    if (!vOpen || !vmodal) return;
    vOpen = false;

    vmodal.classList.remove('open');
    vmodal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('vmodal-open');
    if (window.CGIMANI_LENIS) window.CGIMANI_LENIS.start();

    const el = vwrap && vwrap.querySelector('video');
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }

    setTimeout(() => {
      if (vwrap) vwrap.innerHTML = '';
    }, 320);

    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }
  }

  if (vmodal) {
    $$('[data-close]', vmodal).forEach((el) => el.addEventListener('click', closeVideo));
  }

  window.addEventListener('keydown', (e) => {
    if (!vOpen) return;
    if (e.key === 'Escape') {
      closeVideo();
      return;
    }
    if (e.key === 'Tab' && vframe) {
      const focusables = $$('button, [href], video, [tabindex]:not([tabindex="-1"])', vframe)
        .filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  window.CGIMANI_VIDEO = { open: openVideo, close: closeVideo };
})();
