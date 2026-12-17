/* ═══════════════════════════════════════════════════════════
   CGIMANI — MAIN PAGE CINEMATIC ENGINE
   Three.js Hero + Contact Vortex, GSAP Horizontal Works (RTL/LTR),
   Magnetic Buttons, 3D Tilt Cards, Preloader & Bilingual Renders
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const DATA = window.SITE_DATA;
  const I18N = window.CGIMANI_I18N;
  const VIDEO = window.CGIMANI_VIDEO;
  if (!DATA || !I18N) return;

  const hasGSAP = typeof window.gsap !== 'undefined';
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const isTouch = window.matchMedia('(hover:none), (pointer:coarse)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

  /* ── 1. DYNAMIC BILINGUAL SECTION RENDERERS ── */
  let worksMatchMedia = null;

  function renderAboutStatement(lang) {
    const el = $('#about-statement');
    if (el) el.innerHTML = DATA.i18n[lang].about.statement;
  }

  function renderWorks(lang) {
    const track = $('#works-track');
    if (!track) return;
    const t = DATA.i18n[lang].works;
    const featured = DATA.projects.filter((p) => p.featured);

    track.innerHTML =
      featured
        .map((p, idx) => {
          const copy = p[lang];
          const num = String(idx + 1).padStart(2, '0');
          const isVideo = Boolean(p.video);
          const cursorAttr = isVideo ? 'PLAY' : p.url ? 'OPEN' : 'VIEW';
          const badge = isVideo
            ? `<span class="work-play">${PLAY_SVG}</span><span class="work-yt"><i></i>${t.watchBadge}</span>`
            : p.url
              ? `<span class="work-yt"><i></i>${t.visitBadge} ↗</span>`
              : '';

          return `
            <article class="work-card" data-cursor="${cursorAttr}" data-pid="${p.id}" tabindex="0" role="button" aria-label="${copy.title}">
              <div class="work-media">
                <img src="${p.poster}" alt="${copy.title}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${p.fallbackImg || p.poster}'">
                <div class="work-overlay"></div>
                <div class="work-num">${num}</div>
                ${badge}
              </div>
              <div class="work-info">
                <h3 class="work-title glitch" data-text="${copy.title}">${copy.title}</h3>
                <p class="work-desc">${copy.desc}</p>
                <div class="work-tags">${copy.tags.map((tag) => `<span>${tag}</span>`).join('')}</div>
              </div>
            </article>
          `;
        })
        .join('') +
      `
        <div class="works-end">
          <a href="#contact" class="works-end-link" data-cursor="GO">${t.endCta}</a>
          <a href="works.html" class="works-all-link" data-cursor="ALL">${t.allLink}</a>
        </div>
      `;

    $$('.work-card', track).forEach((card) => {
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
        window.CGIMANI_HOVER_VIDEO(card, card.querySelector('.work-media'), p.video);
      }
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });

    setupHorizontalScroll();
  }

  function renderPipeline(lang) {
    const wrap = $('#process-steps');
    if (!wrap) return;
    wrap.innerHTML = DATA.pipeline
      .map((s) => {
        const copy = s[lang];
        return `
          <div class="p-step">
            <div class="p-dot"></div>
            <div class="p-num">${s.num}</div>
            <div class="p-body">
              <h3>${copy.title}</h3>
              <p>${copy.desc}</p>
            </div>
          </div>
        `;
      })
      .join('');

    if (hasGSAP && window.ScrollTrigger && !reduceMotion) {
      gsap.utils.toArray('.p-step').forEach((step) => {
        gsap.fromTo(
          step,
          { y: 28, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.75,
            ease: 'power4.out',
            scrollTrigger: { trigger: step, start: 'top 88%', once: true }
          }
        );
        ScrollTrigger.create({
          trigger: step,
          start: 'top 65%',
          end: 'bottom 55%',
          onEnter: () => step.classList.add('active'),
          onEnterBack: () => step.classList.add('active')
        });
      });
    }
  }

  let activeStep = 0;

  function renderResumeStage(lang, animate) {
    const tabsEl = $('#stepper-tabs');
    const fillEl = $('#stepper-fill');
    const stageEl = $('#resume-stage');
    if (!tabsEl || !stageEl || !DATA.chapters) return;

    const total = DATA.chapters.length;
    if (activeStep < 0) activeStep = total - 1;
    if (activeStep >= total) activeStep = 0;

    tabsEl.innerHTML = DATA.chapters
      .map((ch, i) => {
        const copy = ch[lang];
        const isActive = i === activeStep;
        return `<button type="button" class="step-btn ${isActive ? 'active' : ''}" role="tab" aria-selected="${isActive}" data-step="${i}" data-cursor="${ch.cursor}"><b>0${i + 1}</b><span>${copy.nav}</span></button>`;
      })
      .join('');

    $$('.step-btn', tabsEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.step);
        if (idx === activeStep) return;
        activeStep = idx;
        renderResumeStage(I18N.getLang(), true);
      });
    });

    if (fillEl) fillEl.style.width = `${((activeStep + 1) / total) * 100}%`;

    const ch = DATA.chapters[activeStep];
    const copy = ch[lang];
    const playLabel = lang === 'fa' ? 'پخش ویدیو ↗' : 'PLAY VIDEO ↗';
    const openLabel = lang === 'fa' ? 'مشاهده آنلاین ↗' : 'VISIT LIVE ↗';
    const prevLabel = lang === 'fa' ? '← مرحله قبل' : '← PREV';
    const nextLabel = lang === 'fa' ? 'مرحله بعد →' : 'NEXT →';

    const buildStageHTML = () => {
      const groupsHtml = copy.blocks
        .map(
          (b) => `
            <div class="stage-group">
              <div class="stage-group-title">${b.label}</div>
              <div class="stage-pills">
                ${b.items.map((item) => `<span class="stage-pill">${item}</span>`).join('')}
              </div>
            </div>
          `
        )
        .join('');

      const hlHtml = copy.highlights
        .map((h) => {
          const actions = [];
          if (h.videoId) {
            actions.push(`<button type="button" class="stage-hl-action js-ch-vid" data-vid="${h.videoId}" data-cursor="PLAY">${playLabel}</button>`);
          }
          if (h.url) {
            actions.push(`<a href="${h.url}" target="_blank" rel="noopener noreferrer" class="stage-hl-action" data-cursor="OPEN">${openLabel}</a>`);
          }
          return `
            <div class="stage-hl-card">
              <div class="stage-hl-name">${h.name}</div>
              <p class="stage-hl-desc">${h.desc}</p>
              ${actions.length ? `<div class="stage-hl-actions">${actions.join('')}</div>` : ''}
            </div>
          `;
        })
        .join('');

      stageEl.innerHTML = `
        <div class="stage-watermark" aria-hidden="true">0${activeStep + 1}</div>
        <div class="stage-top">
          <div class="stage-code">${ch.code}</div>
          <h3 class="stage-title">${copy.title}</h3>
          <p class="stage-lead">${copy.lead}</p>
        </div>
        <div class="stage-groups">${groupsHtml}</div>
        <div class="stage-hl">
          <div class="stage-hl-head">${copy.highlightsTitle}</div>
          <div class="stage-hl-row">${hlHtml}</div>
        </div>
        <div class="stage-footer">
          <div class="stage-counter">STEP <b>0${activeStep + 1}</b> / 0${total}</div>
          <div class="stage-nav">
            <button type="button" class="stage-nav-btn js-step-prev" data-cursor="PREV">${prevLabel}</button>
            <button type="button" class="stage-nav-btn js-step-next" data-cursor="NEXT">${nextLabel}</button>
          </div>
        </div>
      `;

      $$('.js-ch-vid', stageEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = DATA.projects.find((item) => item.id === btn.dataset.vid);
          if (!p || !p.video || !VIDEO) return;
          VIDEO.open({
            video: p.video,
            poster: p.poster,
            youtubeId: p.youtubeId,
            ratio: p.ratio,
            title: p[I18N.getLang()].title
          });
        });
      });

      const prevBtn = stageEl.querySelector('.js-step-prev');
      const nextBtn = stageEl.querySelector('.js-step-next');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          activeStep = (activeStep - 1 + total) % total;
          renderResumeStage(I18N.getLang(), true);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          activeStep = (activeStep + 1) % total;
          renderResumeStage(I18N.getLang(), true);
        });
      }

      if (hasGSAP && !reduceMotion && animate) {
        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
        tl.fromTo('.stage-watermark', { x: 28, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.65 }, 0)
          .fromTo('.stage-top > *', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.06 }, 0.04)
          .fromTo('.stage-pill', { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.025 }, 0.14)
          .fromTo('.stage-hl-card', { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.05 }, 0.22);
      }
    };

    if (hasGSAP && !reduceMotion && animate && stageEl.children.length) {
      gsap.to(stageEl.children, {
        y: -10,
        autoAlpha: 0,
        duration: 0.18,
        ease: 'power2.in',
        onComplete: buildStageHTML
      });
    } else {
      buildStageHTML();
    }
  }

  function setupHorizontalScroll() {
    const track = $('#works-track');
    const worksBar = $('#works-bar');
    if (!hasGSAP || !track || !window.ScrollTrigger) return;

    if (worksMatchMedia) {
      worksMatchMedia.revert();
      worksMatchMedia = null;
    }

    worksMatchMedia = gsap.matchMedia();
    worksMatchMedia.add('(min-width: 1025px)', () => {
      const amount = () => Math.max(0, track.scrollWidth - window.innerWidth + 60);
      const isRtl = () => document.documentElement.dir === 'rtl';

      const tween = gsap.to(track, {
        x: () => (isRtl() ? amount() : -amount()),
        ease: 'none',
        scrollTrigger: {
          trigger: '#works',
          start: 'top top',
          end: () => '+=' + (amount() + window.innerHeight * 0.3),
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (worksBar) worksBar.style.width = (self.progress * 100).toFixed(1) + '%';
          }
        }
      });

      return () => {
        tween.scrollTrigger && tween.scrollTrigger.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'x' });
      };
    });
  }

  function renderAllDynamic(lang) {
    renderAboutStatement(lang);
    renderWorks(lang);
    renderResumeStage(lang, false);
    renderPipeline(lang);
    if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 120);
  }

  I18N.onChange(renderAllDynamic);
  renderAllDynamic(I18N.getLang());

  // Hero Showreel button
  const heroReelBtn = $('#hero-showreel');
  if (heroReelBtn && VIDEO) {
    heroReelBtn.addEventListener('click', () => {
      const s = DATA.showreel;
      VIDEO.open({
        video: s.video,
        poster: s.poster,
        youtubeId: s.youtubeId,
        ratio: s.ratio,
        title: s.title[I18N.getLang()]
      });
    });
  }

  /* ── 2. PRELOADER (SNAPPY + SKIPPED ON REPEAT VISITS) ── */
  const preloader = $('#preloader');
  const fill = $('#pre-bar-fill');
  const countEl = $('#pre-count');
  let progress = 0;
  let finished = false;
  let preTimer = null;

  const alreadyVisited = (() => {
    try {
      return sessionStorage.getItem('cgimani_loaded_v4') === '1';
    } catch (_) {
      return false;
    }
  })();

  const HERO_TARGETS =
    '.ht-letter, .hero-eyebrow, .hero-sub, .hero-desc, .hero-ctas, .hero-hud, .hero-scroll';
  let heroIntroDone = false;

  function heroShowAll() {
    heroIntroDone = true;
    if (hasGSAP) gsap.set(HERO_TARGETS, { clearProps: 'opacity,transform' });
  }

  function heroIntro() {
    if (!hasGSAP || reduceMotion || document.visibilityState === 'hidden') {
      heroShowAll();
      return;
    }
    if (heroIntroDone) return;

    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: heroShowAll
    });

    tl.from('.ht-letter', { yPercent: 115, opacity: 0, rotateX: -70, duration: 1.15, stagger: 0.05 })
      .from('.hero-eyebrow', { y: 20, opacity: 0, duration: 0.8 }, '-=0.8')
      .from('.hero-sub', { y: 20, opacity: 0, duration: 0.8 }, '-=0.7')
      .from('.hero-desc', { y: 22, opacity: 0, duration: 0.8 }, '-=0.7')
      .from('.hero-ctas .btn-magnetic', { y: 22, opacity: 0, duration: 0.75, stagger: 0.09 }, '-=0.65')
      .from('.hero-hud', { opacity: 0, duration: 0.7, stagger: 0.08 }, '-=0.55');

    setTimeout(() => {
      if (!heroIntroDone) tl.progress(1);
    }, 2800);
  }

  function finishLoad() {
    try {
      sessionStorage.setItem('cgimani_loaded_v4', '1');
    } catch (_) {}
    if (preloader) {
      preloader.classList.add('done');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 650);
    }
    document.body.classList.remove('locked');
    heroIntro();
    if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 300);
  }

  if (preloader && (alreadyVisited || reduceMotion)) {
    finished = true;
    preloader.style.display = 'none';
    preloader.classList.add('done');
    heroIntro();
  } else if (preloader) {
    document.body.classList.add('locked');
    preTimer = setInterval(() => {
      progress += Math.random() * 24 + 14;
      if (progress >= 100) progress = 100;
      if (fill) fill.style.width = progress + '%';
      if (countEl) countEl.textContent = String(Math.floor(progress)).padStart(3, '0');
      if (progress >= 100 && !finished) {
        finished = true;
        clearInterval(preTimer);
        setTimeout(finishLoad, 160);
      }
    }, 55);

    setTimeout(() => {
      if (!finished) {
        finished = true;
        clearInterval(preTimer);
        finishLoad();
      }
    }, 1700);
  }

  /* ── 3. SCROLL ANIMATIONS, COUNTERS, MAGNETIC & 3D TILT ── */
  if (hasGSAP && window.ScrollTrigger && !reduceMotion) {
    const lineFill = $('#process-line-fill');
    if (lineFill) {
      gsap.to(lineFill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.process-wrap',
          start: 'top 70%',
          end: 'bottom 72%',
          scrub: 0.5
        }
      });
    }
  }

  $$('.counter').forEach((el) => {
    const target = parseInt(el.dataset.target || '0', 10);
    if (!hasGSAP || !window.ScrollTrigger) {
      el.textContent = target;
      return;
    }
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = Math.floor(obj.v);
          }
        });
      }
    });
  });

  if (hasGSAP && !isTouch && !reduceMotion) {
    $$('.btn-magnetic').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });
      btn.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.22);
        yTo((e.clientY - r.top - r.height / 2) * 0.28);
      });
      btn.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  function bindTiltCards() {
    if (!hasGSAP || isTouch || reduceMotion) return;
    $$('.tilt').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
        gsap.to(card, {
          rotateY: (px - 0.5) * 10,
          rotateX: -(py - 0.5) * 10,
          transformPerspective: 900,
          duration: 0.4,
          ease: 'power2.out'
        });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.75, ease: 'power3.out' });
      });
    });
  }
  bindTiltCards();

  /* ── 4. THREE.JS — HERO SCENE ── */
  function initHeroScene() {
    const canvas = $('#hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (_) {
      return;
    }

    const sizes = () => ({ w: canvas.clientWidth, h: canvas.clientHeight });
    let { w, h } = sizes();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, w / h, 0.1, 120);
    camera.position.z = 15;

    const group = new THREE.Group();
    scene.add(group);

    // Custom GLSL Displaced Obsidian-Crimson Fresnel Core (threejs-shaders)
    const shaderCoreMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPulse: { value: 0 },
        uColorCore: { value: new THREE.Color(0x090406) },
        uColorRim: { value: new THREE.Color(0xff1f1f) },
        uColorHot: { value: new THREE.Color(0xff8a65) }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPulse;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPosition;
        varying float vDisp;

        void main() {
          vec3 p = position;
          float wave1 = sin(p.x * 2.1 + uTime * 1.1) * cos(p.y * 2.1 - uTime * 0.9);
          float wave2 = sin(p.z * 2.6 + uTime * 1.4) * 0.5;
          float disp = (wave1 + wave2) * (0.18 + uPulse * 0.28);
          p += normal * disp;
          vDisp = disp;

          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 worldPos = modelMatrix * vec4(p, 1.0);
          vWorldPosition = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorCore;
        uniform vec3 uColorRim;
        uniform vec3 uColorHot;
        uniform float uPulse;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPosition;
        varying float vDisp;

        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPosition);
          float fresnel = pow(1.0 - max(dot(viewDir, normalize(vWorldNormal)), 0.0), 2.6);
          float ridge = smoothstep(0.06, 0.26, vDisp);
          vec3 col = mix(uColorCore, uColorRim, clamp(fresnel * 1.25 + ridge * 0.45, 0.0, 1.0));
          col = mix(col, uColorHot, pow(fresnel, 4.5) * (0.45 + uPulse * 0.55));
          gl_FragColor = vec4(col, 0.92);
        }
      `,
      transparent: true
    });

    const shaderCore = new THREE.Mesh(new THREE.IcosahedronGeometry(2.65, 5), shaderCoreMat);
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(4.2, 1),
      new THREE.MeshBasicMaterial({ color: 0xff1f1f, wireframe: true, transparent: true, opacity: 0.26 })
    );
    const inner = new THREE.Mesh(
      new THREE.OctahedronGeometry(3.25, 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.1 })
    );
    group.add(shaderCore, core, inner);

    const P_COUNT = 5500;
    const positions = new Float32Array(P_COUNT * 3);
    const colors = new Float32Array(P_COUNT * 3);
    const pSizes = new Float32Array(P_COUNT);
    const seeds = new Float32Array(P_COUNT);

    for (let i = 0; i < P_COUNT; i++) {
      const r = 5.2 + Math.pow(Math.random(), 0.6) * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.75;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const t = Math.random();
      if (t > 0.82) {
        colors[i * 3] = 1;
        colors[i * 3 + 1] = 0.92;
        colors[i * 3 + 2] = 0.9;
      } else if (t > 0.35) {
        colors[i * 3] = 1;
        colors[i * 3 + 1] = 0.14 + Math.random() * 0.2;
        colors[i * 3 + 2] = 0.1;
      } else {
        colors[i * 3] = 0.45 + Math.random() * 0.25;
        colors[i * 3 + 1] = 0.03;
        colors[i * 3 + 2] = 0.03;
      }
      pSizes[i] = Math.random() * 2.2 + 0.4;
      seeds[i] = Math.random() * Math.PI * 2;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));
    pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const pMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() } },
      vertexShader: `
        attribute float aSize; attribute vec3 aColor; attribute float aSeed;
        uniform float uTime; uniform float uPixelRatio;
        varying vec3 vColor; varying float vGlow;
        void main() {
          vColor = aColor;
          vec3 pos = position;
          pos.y += sin(uTime * 0.5 + aSeed) * 0.35;
          pos.x += cos(uTime * 0.35 + aSeed) * 0.22;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = aSize * uPixelRatio * (170.0 / max(-mv.z, 0.1));
          gl_Position = projectionMatrix * mv;
          vGlow = 0.6 + 0.4 * sin(uTime * 1.4 + aSeed * 3.0);
        }
      `,
      fragmentShader: `
        varying vec3 vColor; varying float vGlow;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          gl_FragColor = vec4(vColor * vGlow, smoothstep(0.5, 0.0, d) * 0.9);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    group.add(new THREE.Points(pGeo, pMat));

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, pulse: 0 };
    window.addEventListener('mousemove', (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    });
    const heroSec = $('#hero');
    if (heroSec) {
      heroSec.addEventListener('click', () => {
        pointer.pulse = 1.0;
      });
    }

    const fpsEl = $('#fps');
    let frames = 0;
    let lastFps = performance.now();
    const clock = new THREE.Clock();
    let visible = true;

    function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      pointer.pulse *= 0.94;

      group.rotation.y = t * 0.12 + pointer.x * 0.55;
      group.rotation.x = pointer.y * 0.32 + Math.sin(t * 0.3) * 0.05;
      core.rotation.z = -t * 0.16;
      core.rotation.x = t * 0.09;
      inner.rotation.y = t * 0.3;
      inner.rotation.x = -t * 0.18;
      shaderCore.rotation.y = -t * 0.14;
      shaderCoreMat.uniforms.uTime.value = t;
      shaderCoreMat.uniforms.uPulse.value = pointer.pulse;
      pMat.uniforms.uTime.value = t;

      camera.position.x = pointer.x * 1.1;
      camera.position.y = -pointer.y * 0.8;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);

      frames++;
      const now = performance.now();
      if (now - lastFps > 600) {
        if (fpsEl) fpsEl.textContent = String(Math.min(Math.round((frames * 1000) / (now - lastFps)), 144));
        frames = 0;
        lastFps = now;
      }
    }
    animate();

    window.addEventListener('resize', () => {
      const s = sizes();
      if (!s.w || !s.h) return;
      camera.aspect = s.w / s.h;
      camera.updateProjectionMatrix();
      renderer.setSize(s.w, s.h, false);
    });

    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    }, { threshold: 0 }).observe(canvas);
  }

  /* ── 5. THREE.JS — CONTACT VORTEX ── */
  function initContactScene() {
    const canvas = $('#contact-canvas');
    if (!canvas || typeof THREE === 'undefined') return;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (_) {
      return;
    }

    const sizes = () => ({ w: canvas.clientWidth, h: canvas.clientHeight });
    let { w, h } = sizes();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
    camera.position.set(0, 0, 16);

    const group = new THREE.Group();
    scene.add(group);

    const COUNT = 3600;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const size = new Float32Array(COUNT);
    const seed = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      const arm = Math.floor(Math.random() * 3);
      const t = Math.random();
      const angle = t * Math.PI * 5.2 + (arm * Math.PI * 2) / 3;
      const radius = 1.2 + t * 9;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 3.2 * (1 - t * 0.35);
      pos[i * 3 + 2] = Math.sin(angle) * radius;
      const heat = Math.random();
      col[i * 3] = 1;
      col[i * 3 + 1] = heat > 0.9 ? 0.9 : 0.05 + heat * 0.35;
      col[i * 3 + 2] = heat > 0.9 ? 0.85 : 0.03 + heat * 0.1;
      size[i] = Math.random() * 2.4 + 0.5;
      seed[i] = Math.random() * 6.28;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() } },
      vertexShader: `
        attribute float aSize; attribute vec3 aColor; attribute float aSeed;
        uniform float uTime; uniform float uPixelRatio;
        varying vec3 vColor;
        void main() {
          vColor = aColor;
          vec3 p = position * (1.0 + sin(uTime * 0.6 + aSeed) * 0.04);
          p.y += sin(uTime * 0.8 + aSeed * 2.0) * 0.4;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * uPixelRatio * (190.0 / max(-mv.z, 0.1));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          gl_FragColor = vec4(vColor, smoothstep(0.5, 0.0, d) * 0.85);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    group.add(new THREE.Points(geo, mat));
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(11, 1),
      new THREE.MeshBasicMaterial({ color: 0xff1f1f, wireframe: true, transparent: true, opacity: 0.055 })
    );
    group.add(shell);

    const clock = new THREE.Clock();
    let visible = false;

    function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();
      group.rotation.y = -t * 0.16;
      mat.uniforms.uTime.value = t;
      shell.rotation.y = t * 0.06;
      renderer.render(scene, camera);
    }
    animate();

    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    }, { threshold: 0 }).observe(canvas);

    window.addEventListener('resize', () => {
      const s = sizes();
      if (!s.w || !s.h) return;
      camera.aspect = s.w / s.h;
      camera.updateProjectionMatrix();
      renderer.setSize(s.w, s.h, false);
    });
  }

  let scenesBooted = false;
  function bootScenes() {
    if (scenesBooted) return;
    scenesBooted = true;
    initHeroScene();
    initContactScene();
    if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 400);
  }

  if (document.readyState === 'complete') bootScenes();
  else window.addEventListener('load', bootScenes, { once: true });
})();
