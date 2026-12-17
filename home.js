// TidBit home page: inertial 3D hardware turn, watchmaker 24h dial, FLIP filter, sea-blue blueprint & integrations.
// Built to Emil Kowalski's performance & gesture rules: direct style.transform writes (zero inherited CSS variable
// recalc storms), non-uniform choreography, multi-touch-safe velocity-projected dial drag, authentic e-ink clock hold.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width: 900px)');

  const nav = $('#nav');
  const navProgress = $('#navProgress');
  const turn = $('.turn');
  const stage = $('#stage');
  const phone = $('#phone');
  const phoneScale = $('#phoneScale');
  const phoneShadow = $('#phoneShadow');
  const phoneGlare = $('.phone__glare', phone);
  const tbShadow = $('.phone__tbshadow', phone);
  const demo = $('#demo');
  const refresh = $('#refresh');

  // iPhone 18 Pro in design pixels (375px = 71.85mm)
  const PHONE = { w: 375, h: 783, r: 62, depth: 46 };
  const NAV_H = 64;
  let puck = { x: 17.5, y: 263, w: 340, h: 508 };
  const TB_R = 48;
  const TB_DEPTH = 33;

  // Bespoke 1.6px SVG icons for Filter chips & device preview
  const CHIP_ICONS = {
    heart: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M9 15s-6-3.7-6-8.1A3.4 3.4 0 0 1 9 4.7a3.4 3.4 0 0 1 6 2.2C15 11.3 9 15 9 15Z"/></svg>',
    comment: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9a6 6 0 1 1 2.2 4.65L2.5 14.5l.85-2.7A5.96 5.96 0 0 1 3 9Z"/></svg>',
    calendar: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="13" height="12" rx="2.5"/><path d="M6 2v3M12 2v3M2.5 7.5h13"/></svg>',
    hash: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><path d="M3.5 6.5h11M3.5 11.5h11M7.2 3L5.8 15M12.2 3l-1.4 12"/></svg>',
    users: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="6.5" r="2.5"/><path d="M2.5 14.5a4.5 4.5 0 0 1 9 0"/><circle cx="12.5" cy="7.2" r="2"/><path d="M12.5 11a3.5 3.5 0 0 1 3 3.5"/></svg>',
    mail: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="13" height="10" rx="2"/><path d="M3.5 5.2L9 9.5l5.5-4.3"/></svg>',
    camera: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="12" height="12" rx="3.2"/><circle cx="9" cy="9" r="2.7"/><circle cx="12.6" cy="5.4" r="0.6" fill="currentColor" stroke="none"/></svg>',
    news: '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3.5" width="12" height="11" rx="2"/><path d="M6 7h6M6 10h6M6 12.5h3.5"/></svg>',
  };

  const steps = $$('.step').map((el) => ({
    el,
    ry: Number(el.dataset.ry),
    rx: Number(el.dataset.rx),
    focus: Number(el.dataset.focus || 0),
    view: Number(el.dataset.view || 0),
    centre: 0,
  }));

  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);

  /* ---------- Extruded 3D iPhone Frame + Machined Side Buttons ---------- */

  let railLights = [];
  const backDemo = $('#backDemo');
  let lenses = [];
  function findLenses() {
    lenses = backDemo.contentDocument?.querySelectorAll('.lens-glass') || [];
  }
  backDemo.addEventListener('load', findLenses);
  findLenses();

  function buildEdges() {
    const host = $('#phoneEdges');
    if (!host) return;
    host.textContent = '';

    const hw = PHONE.w / 2;
    const hh = PHONE.h / 2;
    const r = PHONE.r;
    const corners = [
      [hw - r, -hh + r, -90],
      [hw - r, hh - r, 0],
      [-hw + r, hh - r, 90],
      [-hw + r, -hh + r, 180],
    ];
    const points = [];
    const isDesktop = desktop.matches;
    const arcSteps = isDesktop ? 10 : 3;
    for (const [cx, cy, start] of corners) {
      for (let i = 0; i <= arcSteps; i++) {
        const a = ((start + (90 * i) / arcSteps) * Math.PI) / 180;
        points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
    }

    const rgb = (name, fallback) => {
      const hex = getComputedStyle(root).getPropertyValue(name).trim().replace('#', '');
      return hex.length === 6 ? [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) : fallback;
    };
    const dark = rgb('--phone-frame-dark', [105, 123, 148]);
    const light = rgb('--phone-frame-light', [226, 234, 244]);

    const frag = document.createDocumentFragment();
    const segs = [];
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length];
      const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 240));
      for (let s = 0; s < n; s++) {
        segs.push([
          x1 + ((x2 - x1) * s) / n,
          y1 + ((y2 - y1) * s) / n,
          x1 + ((x2 - x1) * (s + 1)) / n,
          y1 + ((y2 - y1) * (s + 1)) / n,
        ]);
      }
    });

    segs.forEach(([x1, y1, x2, y2]) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len < 0.01) return;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const lit = 0.5 + 0.5 * Math.cos(angle - Math.PI / 2 + (Math.PI * 3) / 4);
      const col = dark.map((d, k) => Math.round(lerp(d, light[k], lit)));
      const hi = col.map((c) => Math.min(255, Math.round(c * 1.14)));
      const lo = col.map((c) => Math.max(0, Math.round(c * 0.78)));
      const el = document.createElement('div');
      el.className = 'phone__edge';
      el.style.cssText =
        `width:${len + 1}px;height:${PHONE.depth - 1.5}px;` +
        `left:${-(len + 1) / 2}px;top:${-(PHONE.depth - 1.5) / 2}px;` +
        `background:linear-gradient(180deg,rgb(${lo}) 0%,rgb(${col}) 18%,rgb(${hi}) 46%,rgb(${col}) 76%,rgb(${lo}) 100%);` +
        `transform:translate3d(${(x1 + x2) / 2}px,${(y1 + y2) / 2}px,0) rotateZ(${angle}rad) rotateX(90deg);`;
      frag.appendChild(el);
    });

    // One highlight per straight rail, above the facets and below the buttons.
    railLights = [-1, 1].map(side => {
      const light = document.createElement('div');
      light.className = 'rail-light';
      light.style.transform = `translateX(${side * (hw + 0.2)}px) rotateY(${side * 90}deg)`;
      frag.appendChild(light);
      return light;
    });

    // Side hardware buttons: back-left (-hw) has Side + flush Camera Control; back-right (+hw) has Action + Vol Up/Down
    const buttons = [
      { x: -hw - 1.5, y: -102, h: 84, side: -90, flush: false },
      { x: -hw - 0.6, y: 126, h: 52, side: -90, flush: true },
      { x: hw + 1.5, y: -194, h: 28, side: 90, flush: false },
      { x: hw + 1.5, y: -120, h: 54, side: 90, flush: false },
      { x: hw + 1.5, y: -52, h: 54, side: 90, flush: false },
    ];
    buttons.forEach(({ x, y, h, side, flush }) => {
      const btn = document.createElement('div');
      btn.className = flush ? 'phone__hwbtn phone__hwbtn--flush' : 'phone__hwbtn';
      btn.style.cssText =
        `width:${h}px;height:${flush ? 11 : 8}px;left:${-h / 2}px;top:${flush ? -5.5 : -4}px;` +
        `transform:translate3d(${x}px,${y}px,0) rotateZ(${side}deg) rotateX(90deg);`;
      frag.appendChild(btn);
    });

    // 4 flush antenna band breaks across left and right anodized rails (desktop detail)
    if (isDesktop) {
      const antennas = [
        { x: -hw - 0.3, y: -306, side: -90 },
        { x: hw + 0.3, y: -306, side: 90 },
        { x: -hw - 0.3, y: 312, side: -90 },
        { x: hw + 0.3, y: 312, side: 90 },
      ];
      antennas.forEach(({ x, y, side }) => {
        const ant = document.createElement('div');
        ant.className = 'phone__ant';
        ant.style.cssText =
          `width:6px;height:${PHONE.depth - 2}px;left:-3px;top:${-(PHONE.depth - 2) / 2}px;` +
          `transform:translate3d(${x}px,${y}px,0) rotateZ(${side}deg) rotateX(90deg);`;
        frag.appendChild(ant);
      });
    }

    host.appendChild(frag);
  }

  /* ---------- Layout Metrics ---------- */

  let scalePhone = 0.4;
  let scalePuck = 0.6;
  let focusLine = 0;
  let stageH = 0;
  let mobilePhoneShiftY = 0;
  let mobilePuckShiftY = 0;
  let activeSteps = steps;
  let turnBottom = 0;
  let maxScroll = 1;
  let themedBounds = [];
  let sectionTargetTops = [];

  function measure() {
    const rect = stage.getBoundingClientRect();
    stageH = rect.height;
    const availW = rect.width;

    if (desktop.matches) {
      const availH = stageH - NAV_H - 24;
      scalePhone = Math.min((availH * 0.94) / PHONE.h, (availW * 0.8) / PHONE.w, 1.02);
      scalePuck = Math.min((availH * 0.91) / puck.h, (availW * 0.86) / puck.w, 1.82);
      scalePuck = Math.max(scalePuck, scalePhone);
      mobilePhoneShiftY = 0;
      mobilePuckShiftY = 0;
      focusLine = innerHeight / 2;
    } else {
      // Dedicated sticky hardware stage above scrolling copy: zero text-over-phone overlap
      const topSafe = NAV_H + 4;
      const availH = Math.max(100, stageH - topSafe - 14);
      scalePhone = Math.min((availH * 0.96) / PHONE.h, (availW * 0.86) / PHONE.w, 1.02);
      scalePuck = Math.min((availH * 0.96) / puck.h, (availW * 0.91) / puck.w, 1.82);
      scalePuck = Math.max(scalePuck, scalePhone);
      mobilePhoneShiftY = (topSafe + availH / 2) - stageH / 2;
      mobilePuckShiftY = (topSafe + availH / 2) - stageH / 2;
      focusLine = stageH + (innerHeight - stageH) * 0.5;
    }

    // Share the available room between the moving display and the phone.
    const room = availW / (2 * scalePhone);
    const lift = clamp((room - 185) / 185, 0.24, 1);
    phone.style.setProperty('--lift', lift.toFixed(3));
    phone.style.setProperty('--counter', clamp((370 - room) * 0.34, 0, 38).toFixed(1) + 'px');

    const scrollY = window.scrollY;
    activeSteps = [];
    for (const step of steps) {
      const r = step.el.getBoundingClientRect();
      if (r.height < 1) continue;
      step.centre = r.top + scrollY + r.height / 2;
      activeSteps.push(step);
    }
    if (!activeSteps.length) activeSteps = [steps[0]];
    if (!desktop.matches) activeSteps[0].centre = Math.min(activeSteps[0].centre, focusLine);

    const turnRect = turn.getBoundingClientRect();
    turnBottom = turnRect.bottom + scrollY;
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);

    // Cache section bounds so scroll never triggers forced synchronous layout
    themedBounds = themed.map((el) => {
      const r = el.getBoundingClientRect();
      return { el, top: r.top + scrollY, bottom: r.bottom + scrollY };
    });
    sectionTargetTops = sectionTargets.map(({ id, el }) => ({
      id,
      top: el.getBoundingClientRect().top + scrollY,
    }));
  }

  /* ---------- Theme & Active Nav Sync ---------- */

  function setTurnTheme(theme) {
    if (turn.dataset.theme === theme) return;
    turn.dataset.theme = theme;
    syncNav();
  }

  const themed = $$('main > [data-theme], .footer');
  const navLinks = $$('.nav__links a[data-section]');
  const navCta = $('.nav__cta');
  const sectionTargets = [
    ...navLinks.map((a) => ({ id: a.dataset.section, el: $(`#${a.dataset.section}`) })),
    { id: null, el: $('#cta') },
  ].filter((x) => x.el);

  /* Reveal nav CTA only when neither the hero CTA nor the finale CTA is in view */
  if (navCta && 'IntersectionObserver' in window) {
    const heroCta = $('.step--hero .btn');
    const finaleCta = $('#cta .btn');
    let heroCtaVisible = true;
    let finaleCtaVisible = false;
    let lastShowNavCta = false;

    const updateNavCta = () => {
      const show = !heroCtaVisible && !finaleCtaVisible;
      if (show === lastShowNavCta) return;
      lastShowNavCta = show;
      nav.classList.toggle('nav--cta', show);
      if (show) {
        navCta.removeAttribute('aria-hidden');
        navCta.removeAttribute('tabindex');
      } else {
        navCta.setAttribute('aria-hidden', 'true');
        navCta.tabIndex = -1;
      }
    };

    if (heroCta) {
      new IntersectionObserver(
        (entries) => {
          heroCtaVisible = entries[0].isIntersecting;
          updateNavCta();
        },
        { rootMargin: `-${NAV_H}px 0px 0px 0px`, threshold: 0.05 },
      ).observe(heroCta);
    }

    if (finaleCta) {
      new IntersectionObserver(
        (entries) => {
          finaleCtaVisible = entries[0].isIntersecting;
          updateNavCta();
        },
        { threshold: 0.05 },
      ).observe(finaleCta);
    }
  } else if (navCta) {
    nav.classList.add('nav--cta');
    navCta.removeAttribute('aria-hidden');
    navCta.removeAttribute('tabindex');
  }

  let lastSolid = null;
  let lastActiveId = undefined;
  let lastProgress = '';

  function syncNav() {
    const sy = window.scrollY;
    const navProbe = sy + NAV_H;
    let theme = 'ink';
    for (let i = 0; i < themedBounds.length; i++) {
      const b = themedBounds[i];
      if (b.top <= navProbe && b.bottom > navProbe) {
        theme = b.el.dataset.theme;
        break;
      }
    }
    if (root.dataset.theme !== theme) {
      root.dataset.theme = theme;
      $('meta[name="theme-color"]')?.setAttribute('content', ({ paper: '#dcd6cc', sand: '#d3ccc0' })[theme] || '#181311');
    }

    const solid = sy > 24;
    if (solid !== lastSolid) {
      lastSolid = solid;
      nav.classList.toggle('nav--solid', solid);
    }

    if (navProgress) {
      const p = clamp(sy / maxScroll).toFixed(4);
      if (p !== lastProgress) {
        lastProgress = p;
        navProgress.style.transform = `scaleX(${p})`;
      }
    }

    let activeId = null;
    const probe = sy + innerHeight * 0.38;
    for (let i = 0; i < sectionTargetTops.length; i++) {
      if (sectionTargetTops[i].top <= probe) activeId = sectionTargetTops[i].id;
    }
    if (activeId !== lastActiveId) {
      lastActiveId = activeId;
      navLinks.forEach((a) => {
        if (a.dataset.section === activeId) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
  }

  /* ---------- Embedded Live E-Ink Demo & 6.4mm Side ---------- */

  let demoWin = null;
  let currentView = 0;

  function showView(index) {
    if (index === currentView) return;
    currentView = index;
    try {
      demoWin?.navigateToView?.(index);
      demoWin?.simulateEinkRefresh?.();
    } catch (_) {}
  }

  function buildTbSide() {
    const host = $('#phoneTbSide');
    if (!host) return;
    host.textContent = '';
    const { w, h } = puck;
    const r = Math.min(TB_R, w / 2, h / 2);
    const d = TB_DEPTH;
    const corners = [
      [w - r, r, -90],
      [w - r, h - r, 0],
      [r, h - r, 90],
      [r, r, 180],
    ];
    const points = [];
    const stepsPerCorner = desktop.matches ? 5 : 2;
    for (const [cx, cy, start] of corners) {
      for (let i = 0; i <= stepsPerCorner; i++) {
        const a = ((start + (90 * i) / stepsPerCorner) * Math.PI) / 180;
        points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
    }
    const frag = document.createDocumentFragment();
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length];
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len < 0.01) return;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const lit = 0.5 + 0.5 * Math.cos(angle - Math.PI / 2 + (Math.PI * 3) / 4);
      const el = document.createElement('div');
      el.className = 'phone__tbstrip';
      el.style.cssText =
        `width:${len + 1}px;height:${d}px;left:${-(len + 1) / 2}px;top:${-d / 2}px;` +
        `--lit:${lit.toFixed(3)};` +
        `transform:translate3d(${(x1 + x2) / 2}px,${(y1 + y2) / 2}px,${d / 2}px) rotateZ(${angle}rad) rotateX(90deg);`;
      frag.appendChild(el);
    });
    host.appendChild(frag);
  }

  function placeTb() {
    phone.style.setProperty('--tb-x', puck.x + 'px');
    phone.style.setProperty('--tb-y', puck.y + 'px');
    phone.style.setProperty('--tb-w', puck.w + 'px');
    phone.style.setProperty('--tb-h', puck.h + 'px');
    buildTbSide();
  }

  const attachment = $('#phoneTb');
  let contactTime = -Infinity;
  function snapDisplay() {
    if (reduceMotion || phone.classList.contains('snapping')) return;
    // Contact is the 73% keyframe of magnetic-seat.
    const untilContact = 1350 * 0.73;
    contactTime = performance.now() + untilContact;
    phone.classList.add('snapping');
    // Retiming the active reveal avoids restarting it when the iframe loads.
    // If it has already finished, leave the headline sharp.
    const reveal = $('.focus-line').getAnimations().find(a => a.animationName === 'contact-focus');
    if (reveal) {
      const remaining = reveal.effect.getComputedTiming().endTime - reveal.currentTime;
      if (remaining > 0) reveal.updatePlaybackRate(remaining / untilContact);
    }
  }
  attachment.addEventListener('animationend', e => {
    if (e.animationName === 'magnetic-seat') phone.classList.remove('snapping');
  });

  async function onDemoReady() {
    const doc = demo.contentDocument;
    const panel = doc?.querySelector('.magsafe-container');
    if (!panel || phone.classList.contains('is-ready')) return;
    await doc.fonts.ready;
    if (doc !== demo.contentDocument || phone.classList.contains('is-ready')) return;

    demoWin = demo.contentWindow;
    const hi = Number(doc.documentElement.dataset.hi || 1);
    const { left, top, width, height } = panel.getBoundingClientRect();
    // Normalize CSS zoom: 2 coords back to 375x783 design space
    const div = hi > 1 && width > 420 ? hi : 1;
    if (width > 100) puck = { x: left / div, y: top / div, w: width / div, h: height / div };
    placeTb();
    if (scrollY > 40) root.classList.remove('intro');
    phone.classList.add('is-ready');
    if (root.classList.contains('intro')) snapDisplay();
    measure();
    computePose(true);
  }

  /* ---------- Inertial Scroll -> 3D Pose (Direct Transform Writes, Zero Inherited CSS Var Recalc) ---------- */

  let firstUpdate = true;
  let facingFront = false;
  let targetPose = { ry: -24, rx: 7, scale: 0.4, shift: 32, focus: 0 };
  let curPose = { ry: -24, rx: 7, scale: 0.4, shift: 32, focus: 0 };
  let ptrX = 0;
  let ptrY = 0;
  let tiltX = 0, tiltY = 0;
  let poseRaf = 0;
  let syncField = () => {};

  function renderPose(animateTheme) {
    const pWeight = reduceMotion ? 0 : (1 - curPose.focus) * (desktop.matches ? 1 : 0);
    if (curPose.ry > -20 && phone.classList.contains('snapping')) {
      phone.classList.remove('snapping');
      root.classList.remove('intro');
      contactTime = -Infinity;
    }
    const opening = smooth(clamp((68 - curPose.ry) / 92));
    // Let each turn trace a shallow arc, with zero offset at each reading position.
    const leg = curPose.ry < 162 ? (curPose.ry + 24) / 186 : (curPose.ry - 162) / 187;
    const arc = reduceMotion ? 0 : Math.sin(Math.PI * clamp(leg)) ** 2;
    const bank = arc * (curPose.ry < 162 ? 1 : -1);
    const roll = opening * (desktop.matches ? 10 : 7) - 5 * bank;
    const slide = bank * (desktop.matches ? 34 : 13);
    const ry = curPose.ry + tiltX * 4.5 * pWeight;
    const rx = curPose.rx - 6 * arc - tiltY * 3.2 * pWeight;

    const sceneScale = curPose.scale * (1 - opening * 0.09 - 0.07 * arc);
    syncField(roll, ry, sceneScale, slide);

    const isFlat = curPose.focus > 0.92;
    const settledFlat = isFlat && Math.abs(rx) < 0.25 && Math.abs(ry - 360) < 0.35;

    // Direct compositor writes — drop 3D matrix completely when settled flat so zoomed-in e-ink text is vector-sharp
    phone.style.transform = settledFlat ? 'none' : `rotateZ(${roll.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    phoneScale.style.transform = `translate3d(${slide.toFixed(1)}px, ${curPose.shift.toFixed(1)}px, 0) scale(${sceneScale.toFixed(4)})`;

    const incidence = Math.sin(ry * Math.PI / 180);
    if (!isFlat) {
      const height = Math.sin(ry * Math.PI / 90) * 196 - rx * 3;
      for (const rail of railLights) rail.style.translate = `0 ${height.toFixed(1)}px`;
      for (const lens of lenses) {
        lens.style.setProperty('--reflection', `${(incidence * 10).toFixed(1)}px ${(rx * .62).toFixed(1)}px`);
      }
    }
    if (phoneGlare) {
      phoneGlare.style.transform = `translateX(${(incidence * 35).toFixed(1)}%)`;
    }
    if (tbShadow) {
      tbShadow.style.opacity = clamp(1 - curPose.focus * 1.15).toFixed(3);
    }

    const cos = Math.cos((ry * Math.PI) / 180);
    const shadowScale = curPose.scale * (0.25 + 0.75 * Math.abs(cos));
    phoneShadow.style.transform = `translateX(-50%) scaleX(${shadowScale.toFixed(4)})`;
    phoneShadow.style.opacity = (ry > 262 ? 1 - curPose.focus : 0).toFixed(2);

    phone.classList.toggle('is-flat', isFlat);

    const front = cos < 0;
    if (front !== facingFront) {
      facingFront = front;
      phone.classList.toggle('is-front', front);
      turn.classList.toggle('show-noise', front);
      front ? noise.start() : noise.stop();
    }

    setTurnTheme(ry > 262 ? 'paper' : 'ink', animateTheme && !firstUpdate);
    firstUpdate = false;
  }

  // Keep the same settling time on high-refresh and slower displays.
  let lastPoseTime = 0;
  function stepPose(now) {
    poseRaf = 0;
    const dt = lastPoseTime ? clamp(now - lastPoseTime, 1, 160) : 16.67;
    lastPoseTime = now;
    const ease = 1 - Math.exp(-dt / 95);
    const tiltEase = 1 - Math.exp(-dt / 150);
    tiltX = lerp(tiltX, ptrX, tiltEase);
    tiltY = lerp(tiltY, ptrY, tiltEase);
    curPose.ry = lerp(curPose.ry, targetPose.ry, ease);
    curPose.rx = lerp(curPose.rx, targetPose.rx, ease);
    curPose.scale = lerp(curPose.scale, targetPose.scale, ease);
    curPose.shift = lerp(curPose.shift, targetPose.shift, ease);
    curPose.focus = lerp(curPose.focus, targetPose.focus, ease);

    renderPose(true);

    const delta =
      10 * (Math.abs(tiltX - ptrX) + Math.abs(tiltY - ptrY)) +
      Math.abs(curPose.ry - targetPose.ry) +
      Math.abs(curPose.rx - targetPose.rx) +
      Math.abs(curPose.scale - targetPose.scale) * 200 +
      Math.abs(curPose.focus - targetPose.focus) * 100;

    if (delta > 0.08) {
      poseRaf = requestAnimationFrame(stepPose);
    } else {
      lastPoseTime = 0;
      curPose = { ...targetPose };
      renderPose(true);
    }
  }

  let mobileTourView = 0;

  function computePose(immediate = false) {
    const list = activeSteps.length ? activeSteps : steps;
    const y = window.scrollY + focusLine;
    let i = 0;
    while (i < list.length - 1 && y >= list[i + 1].centre) i++;
    const a = list[i];
    const b = list[Math.min(i + 1, list.length - 1)];
    const span = b.centre - a.centre;
    const raw = span > 0 ? clamp((y - a.centre) / span) : 0;
    let t = smooth(clamp((raw - 0.06) / 0.88));
    if (reduceMotion) t = raw < 0.5 ? 0 : 1;

    const focus = lerp(a.focus, b.focus, t);
    const scale = lerp(scalePhone, scalePuck, focus);
    const puckOffset = puck.y + puck.h / 2 - PHONE.h / 2;
    const shift = desktop.matches
      ? (NAV_H / 2 - 14 * focus) - puckOffset * scale * focus
      : lerp(mobilePhoneShiftY, mobilePuckShiftY, focus) - puckOffset * scale * focus;

    targetPose = {
      ry: lerp(a.ry, b.ry, t),
      rx: lerp(a.rx, b.rx, t),
      focus,
      scale,
      shift,
    };

    const current = raw < 0.5 ? a : b;
    const desiredView = !desktop.matches && current.focus === 1 ? mobileTourView : current.view;
    showView(desiredView);
    syncNav();

    if (immediate || reduceMotion) {
      cancelAnimationFrame(poseRaf);
      poseRaf = 0;
      lastPoseTime = 0;
      curPose = { ...targetPose };
      renderPose(!immediate);
    } else if (!poseRaf) {
      poseRaf = requestAnimationFrame(stepPose);
    }
  }

  if (!reduceMotion) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || window.scrollY > turn.offsetHeight) return;
      ptrX = (e.clientX / innerWidth - 0.5) * 2;
      ptrY = (e.clientY / innerHeight - 0.5) * 2;
      if (!poseRaf) poseRaf = requestAnimationFrame(stepPose);
    }, { passive: true });
  }

  function wireTourRail() {
    const tourSteps = $$('.step--tour');
    const firstTour = tourSteps[0];
    const tourMeta = tourSteps.map((s) => ({
      num: $('.tour-num', s)?.textContent || '',
      title: $('.title--tour', s)?.textContent || '',
      lede: $('.lede', s)?.textContent || '',
    }));

    function applyMobileTourCopy(idx) {
      if (!firstTour || !tourMeta[idx]) return;
      mobileTourView = idx;
      const numEl = $('.tour-num', firstTour);
      const titleEl = $('.title--tour', firstTour);
      const ledeEl = $('.lede', firstTour);
      if (numEl) numEl.textContent = tourMeta[idx].num;
      if (titleEl) titleEl.textContent = tourMeta[idx].title;
      if (ledeEl) ledeEl.textContent = tourMeta[idx].lede;
      $$('.tour-pill', firstTour).forEach((p) => {
        p.classList.toggle('is-active', Number(p.dataset.jump) === idx);
      });
    }

    $$('.tour-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.jump);
        if (!desktop.matches) {
          applyMobileTourCopy(idx);
          showView(idx);
          return;
        }
        const target = tourSteps[idx];
        if (!target) return;
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        showView(idx);
      });
    });

    desktop.addEventListener('change', () => {
      if (desktop.matches) applyMobileTourCopy(0);
    });
  }

  /* ---------- The Front: Realistic iOS Lock Screen Noise ---------- */

  const noise = (() => {
    const stack = $('#lockStack');
    const more = $('#lockMore');
    const lock = $('#lock');
    const counter = $('#noiseCount');
    const label = $('#noiseLabel');
    const APP_MARKS = {
      messages: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5c-5 0-9 3.4-9 7.6 0 2.3 1.2 4.4 3.2 5.8-.1 1.3-.7 2.5-1.4 3.4 1.8-.2 3.4-.9 4.5-1.7.9.2 1.8.3 2.7.3 5 0 9-3.4 9-7.6s-4-7.8-9-7.8Z"/></svg>',
      mail: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="currentColor" stroke="none"/><path d="M4.5 7.2 12 13l7.5-5.8" stroke="#1884ff" stroke-width="2"/></svg>',
      instagram: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r="1.1" fill="currentColor" stroke="none"/></svg>',
      news: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M7.5 8.5h9M7.5 12h9M7.5 15.5h5.5" stroke="#ff3b4e" stroke-width="2" stroke-linecap="round"/></svg>',
      shop: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8.5h12l-1 11.5H7L6 8.5Z" fill="currentColor" stroke="none"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>',
      video: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8.5 6.8a1.2 1.2 0 0 1 1.84-1.02l8.4 5.2a1.2 1.2 0 0 1 0 2.04l-8.4 5.2A1.2 1.2 0 0 1 8.5 17.2V6.8Z"/></svg>',
      slack: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9.5 4.5v15M14.5 4.5v15M4.5 9.5h15M4.5 14.5h15"/></svg>',
    };
    const feed = [
      ['Messages', 'linear-gradient(180deg, #5ef078, #28c840)', APP_MARKS.messages, 'Maya: are you seeing this??', 'now'],
      ['Mail', 'linear-gradient(180deg, #4cb4ff, #1884ff)', APP_MARKS.mail, 'Your order has shipped', '1m ago'],
      ['Instagram', 'linear-gradient(135deg, #f58529, #dd2a7b 55%, #8134af)', APP_MARKS.instagram, '14 people liked your photo', '2m ago'],
      ['News', 'linear-gradient(180deg, #ff5f6d, #ff2d55)', APP_MARKS.news, 'Breaking: markets react to midday update', 'now'],
      ['Slack', 'linear-gradient(135deg, #611f69, #4a154b)', APP_MARKS.slack, '#launch: 9 new messages in thread', 'now'],
      ['Shop', 'linear-gradient(180deg, #ffb340, #ff8800)', APP_MARKS.shop, 'Flash sale ends in 2 hours', 'now'],
      ['YouTube', 'linear-gradient(180deg, #ff453a, #d70015)', APP_MARKS.video, 'New upload from a channel you watched once', 'now'],
      ['Messages', 'linear-gradient(180deg, #5ef078, #28c840)', APP_MARKS.messages, 'Group chat: 23 new messages', 'now'],
      ['Mail', 'linear-gradient(180deg, #4cb4ff, #1884ff)', APP_MARKS.mail, 'Re: Re: Re: quick question before EOD', 'now'],
      ['Instagram', 'linear-gradient(135deg, #f58529, #dd2a7b 55%, #8134af)', APP_MARKS.instagram, 'Someone you may know just joined', 'now'],
    ];
    // Echo the same notifications at the snap and on the lock screen.
    if (!reduceMotion) {
      const echoes = document.createElement('div');
      echoes.className = 'echoes';
      echoes.setAttribute('aria-hidden', 'true');
      for (const i of [0, 2, 1, 7]) {
        const [app, bg, svg, text] = feed[i];
        const echo = document.createElement('div');
        echo.className = 'echo';
        echo.style.setProperty('--c', bg);
        echo.innerHTML = `<span class="note__icon">${svg}</span><span><b>${app}</b>${text}</span>`;
        echoes.append(echo);
      }
      stage.append(echoes);
    }

    const MAX = 5;
    let count = 0;
    let next = 0;
    let timer = null;

    function push(buzz = true) {
      const [app, bg, svg, text, ago] = feed[next++ % feed.length];
      const li = document.createElement('li');
      li.className = 'note';
      li.style.setProperty('--c', bg);
      li.innerHTML =
        `<span class="note__icon">${svg}</span>` +
        `<span><span class="note__top"><span>${app}</span><span>${ago}</span></span>` +
        `<span class="note__text">${text}</span></span>`;
      stack.prepend(li);
      if (buzz && !reduceMotion && count >= 3) {
        // Slide older cards down together as the new one lands.
        for (const card of Array.from(stack.children).slice(1, MAX)) {
          card.animate([{ translate: '0 -60px' }, { translate: '0 0' }],
            { duration: 320, easing: 'cubic-bezier(.18,.82,.24,1)' });
        }
      }
      while (stack.children.length > MAX) stack.lastElementChild.remove();
      count++;
      counter.textContent = count;
      if (label) {
        label.innerHTML = `${count === 1 ? 'interruption' : 'interruptions'} since<br>you turned it over`;
      }
      more.textContent = count > MAX ? `+${count - MAX} more notifications` : '';
      if (buzz && !reduceMotion) {
        lock.classList.remove('is-buzzing');
        void lock.offsetWidth;
        lock.classList.add('is-buzzing');
      }
    }

    return {
      start() {
        if (timer) return;
        if (reduceMotion) {
          while (count < MAX) push(false);
          return;
        }
        if (!count) {
          push(false);
          push(false);
        }
        push();
        // A short burst, then space arrivals out while the front stays visible.
        const delays = [360, 460, 680, 940, 1600];
        let beat = 0;
        function arrive() {
          if (!document.hidden) push();
          timer = setTimeout(arrive, delays[Math.min(++beat, delays.length - 1)]);
        }
        timer = setTimeout(arrive, delays[0]);
      },
      stop() {
        clearTimeout(timer);
        timer = null;
      },
    };
  })();

  function tickClock() {
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');
    const date = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    $$('[data-clock]').forEach((el) => (el.textContent = time));
    $$('[data-date]').forEach((el) => (el.textContent = date));
  }

  // Reuse the constructed frame and graphite strips without duplicating IDs
  // or sharing widget state with the tour.
  function clonePhone() {
    const copy = phone.cloneNode(true);
    $$('.rail-light', copy).forEach(light => light.remove());
    $('.phone__face--front', copy).remove();
    copy.removeAttribute('id');
    $$('[id]', copy).forEach(node => node.removeAttribute('id'));
    copy.className = 'phone is-ready';
    copy.style.transform = 'none';
    copy.style.setProperty('--tb-x', puck.x + 'px');
    copy.style.setProperty('--tb-y', puck.y + 'px');
    copy.style.setProperty('--tb-w', puck.w + 'px');
    copy.style.setProperty('--tb-h', puck.h + 'px');
    return copy;
  }

  /* ---------- Interactive setup cards ---------- */

  function wireHowItWorks() {
    const section = $('#how');
    const scene = $('.how__stage', section);
    const model = $('.how__model', section);
    const shade = $('.how__shadow', section);
    const core = $('.how__core', section);
    const switches = $$('.vig-toggle', section);
    const status = $('output', section);
    const [snap, glance] = $$('.how__hit', section);
    const caption = $('.how__glance + h3 + p', section);
    const defaultCaption = caption.textContent;
    const timers = new Set();
    let automatic = !reduceMotion;
    const previews = $$('.how__preview', section);
    new ResizeObserver(([entry]) => {
      const scale = Math.min(.44, entry.contentRect.width * .42 / puck.w);
      previews[0].style.setProperty('--preview-scale', scale);
    }).observe($('.how__pair', section));
    let current = 0;
    let puckLayer, ring, contact;

    function preview(refresh) {
      const selected = switches[current];
      const count = switches.filter(input => input.checked).length;
      const name = selected?.parentElement.textContent;
      status.textContent = selected ? 'Showing ' + name : 'No screens selected';
      glance.disabled = count < 2;
      caption.textContent = count > 1 ? defaultCaption
        : count ? name + ' · Enable another screen in Pair.' : 'Choose a screen in Pair.';
      for (const live of previews) {
        if (!live.contentWindow?.navigateToView) continue;
        const doc = live.contentDocument;
        $('.content', doc).style.visibility = selected ? '' : 'hidden';
        if (selected) live.contentWindow.navigateToView(current);
        $$('.page-indicator', doc).forEach((icon, i) => {
          icon.style.visibility = switches[i].checked ? '' : 'hidden';
        });
        if (refresh && !reduceMotion) live.contentWindow.simulateEinkRefresh(false);
      }
    }

    previews.forEach(view => view.addEventListener('load', () => preview(false)));
    preview(false);
    switches.forEach((input, i) => input.addEventListener('change', () => {
      if (input.checked) current = i;
      else if (i === current) current = switches.findIndex(item => item.checked);
      preview(true);
    }));
    function nextScreen() {
      for (let step = 0; step < switches.length; step++) {
        current = (current + 1) % switches.length;
        if (switches[current].checked) break;
      }
      preview(true);
    }
    glance.addEventListener('click', nextScreen);

    function mount() {
      const copy = clonePhone();
      puckLayer = $('.phone__tb', copy);
      contact = $('.phone__tbshadow', copy);
      ring = document.createElement('div');
      ring.className = 'how__ring';
      $('.phone__face--back', copy).append(ring);
      model.append(copy);
    }

    let lift = 0;
    let frame = 0;
    function draw() {
      const width = scene.clientWidth;
      const scale = Math.min(.58, width / 590) * (1 - .22 * lift);
      const pose = `translate3d(${width * .16 * lift}px,${scale * PHONE.h / 2 - scene.clientHeight / 2 + 12 - lift * 14}px,0) rotateY(${-10 - 20 * lift}deg) scale3d(${scale},${scale},${scale})`;
      model.style.transform = core.style.transform = pose;
      puckLayer.style.transform = `translate3d(${-168 * lift}px,${-115 * lift}px,${23 + 172 * lift}px) rotateY(${12 * lift}deg) rotateZ(${-7 * lift}deg)`;
      ring.style.opacity = smooth(clamp(lift * 1.6));
      contact.style.opacity = (1 - lift) ** 3;
      shade.style.transform = `translate3d(8px,10px,-8px) ${pose}`;
      shade.style.opacity = .2;
    }

    function moveDisplay(to, duration = to ? 540 : 420) {
      if (!puckLayer) return;
      cancelAnimationFrame(frame);
      const from = lift;
      snap.setAttribute('aria-pressed', String(!to));
      const start = performance.now();
      function move(now) {
        const t = reduceMotion ? 1 : clamp((now - start) / duration);
        lift = lerp(from, to, to ? 1 - (1 - t) ** 3 : smooth(t));
        draw();
        if (t < 1) frame = requestAnimationFrame(move);
      }
      move(start);
    }
    snap.addEventListener('click', () => moveDisplay(Number(snap.getAttribute('aria-pressed') === 'true')));

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      mount();
      draw();
      new ResizeObserver(draw).observe(scene);
    }, { rootMargin: '70% 0px' });
    observer.observe(scene);

    if (!automatic) return;

    // One shared clock keeps the demos staggered. Leave the second
    // half of each cycle still so there's time to read the screens.
    const cards = $$('.how__canvas', section);
    const visible = new Set();
    let pending = null;
    let firstSnap = true;
    const watching = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const index = cards.indexOf(entry.target);
        if (entry.intersectionRatio >= .5) visible.add(index);
        else visible.delete(index);
      }
      restart();
    }, { threshold: .5 });

    function later(delay, action) {
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (automatic && !document.hidden) action();
      }, delay);
      timers.add(timer);
    }

    function cycle() {
      const together = visible.size > 1;
      if (visible.has(0)) {
        later(350, () => {
          moveDisplay(firstSnap ? 1 : .58, 920);
          firstSnap = false;
        });
        later(1750, () => moveDisplay(0, 620));
      }
      if (visible.has(1)) {
        const delay = together ? 3000 : 550;
        later(delay, () => {
          pending = (current + 1) % switches.length;
          switches[pending].checked = false;
          preview(false);
        });
        later(delay + 1250, () => {
          current = pending;
          switches[current].checked = true;
          pending = null;
          preview(false);
        });
      }
      if (visible.has(2)) {
        later(together ? 6700 : 1000, () => {
          current = (current + 1) % switches.length;
          preview(false);
        });
      }
      later(together ? 14500 : 9800, cycle);
    }

    function restart() {
      if (!automatic) return;
      timers.forEach(clearTimeout);
      timers.clear();
      if (pending !== null) {
        switches[pending].checked = true;
        pending = null;
        preview(false);
      }
      if (snap.getAttribute('aria-pressed') === 'false') moveDisplay(0, 620);
      if (visible.size && !document.hidden) cycle();
    }
    document.addEventListener('visibilitychange', restart);

    function takeOver(event) {
      if (!automatic || !event.target.closest('.how__hit, .vig-row')) return;
      if (event.type === 'focusin' && !event.target.matches(':focus-visible')) return;
      automatic = false;
      watching.disconnect();
      document.removeEventListener('visibilitychange', restart);
      timers.forEach(clearTimeout);
      timers.clear();
      if (event.target !== snap && snap.getAttribute('aria-pressed') === 'false') moveDisplay(0);
      // Keep the switches exactly as they were when the visitor took over.
      pending = null;
      status.setAttribute('aria-live', 'polite');
    }
    status.setAttribute('aria-live', 'off');
    section.addEventListener('focusin', takeOver);
    section.addEventListener('click', takeOver, true);
    cards.forEach(card => watching.observe(card));
  }

  /* ---------- Calm field ---------- */

  function wireCalmField() {
    const canvas = document.createElement('canvas');
    canvas.className = 'stage__field';
    canvas.setAttribute('aria-hidden', 'true');
    const field = $('.turn__field');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let visible = true;
    let last = 0;
    let host = null;
    let rafId = 0;

    const blue = root.classList.contains('blue');
    let cx = 0, cy = 0, slide = 0, angle = 0, halfW = 0, halfH = 0;

    function size() {
      const want = desktop.matches && field ? field : stage;
      if (host !== want) { host = want; host.prepend(canvas); }
      const dpr = desktop.matches ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      W = host.clientWidth;
      H = host.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bounds = stage.getBoundingClientRect();
      const origin = canvas.getBoundingClientRect();
      cx = bounds.left - origin.left + bounds.width / 2;
      cy = bounds.top - origin.top + bounds.height / 2;
    }

    // Offset each rounded outline from the phone. A soft pulse moves
    // outward as the spacing slowly expands and contracts.
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      const strength = 1 - smooth(clamp((curPose.ry - 5) / 110));
      if (!strength || !halfW) return;
      const elapsed = t - contactTime;
      const cycle = ((Number.isFinite(elapsed) ? Math.max(0, elapsed) : t) % 10000) / 10000;
      // Four seconds expanding, six releasing. Contact sends one brighter wave.
      const breath = reduceMotion ? 0.5 : smooth(cycle < 0.4 ? cycle / 0.4 : (1 - cycle) / 0.6);
      const settle = smooth(clamp((elapsed + 120) / 620));
      const gap = (desktop.matches ? 28 : 21) + 5 * breath;
      const reach = desktop.matches ? Math.min(W * 0.35, 540) : W * 0.66;
      ctx.save();
      ctx.translate(cx + slide, cy + curPose.shift);
      ctx.rotate(angle);
      ctx.strokeStyle = blue ? '#c3e2ff' : '#f6d6b6';
      ctx.lineWidth = 1;
      for (let off = 24 + breath * 10; off < reach; off += gap) {
        const pulse = reduceMotion ? 0.5 : (1 + Math.cos(off / 43 - cycle * 4 * Math.PI)) / 2;
        const wave = Math.max(0, 1 - Math.abs(off - elapsed * 0.34) / 95);
        const light = (0.11 + 0.1 * pulse) * (0.22 + 0.78 * settle) + 0.54 * wave * wave;
        ctx.globalAlpha = strength * light * (1 - off / reach) ** 1.65;
        const x = halfW + off;
        const y = halfH + off;
        ctx.beginPath();
        ctx.roundRect(-x, -y, 2 * x, 2 * y, halfW * 0.35 + off);
        ctx.stroke();
      }
      ctx.restore();
    }

    function frame(t) {
      rafId = 0;
      if (!visible || document.hidden) return;
      const minInterval = desktop.matches ? 33 : 66;
      if (t - last >= minInterval) {
        last = t;
        draw(t);
        if (curPose.ry >= 115) return;
      }
      rafId = requestAnimationFrame(frame);
    }

    function syncLoop() {
      if (reduceMotion) return;
      if (visible && !document.hidden) {
        if (!rafId) rafId = requestAnimationFrame(frame);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function refreshField() {
      if (reduceMotion) draw(0);
      else if (curPose.ry < 115 && !rafId) syncLoop();
    };
    syncField = (roll, ry, scale, offset) => {
      slide = offset;
      angle = roll * Math.PI / 180;
      halfW = PHONE.w * scale * Math.max(0.24, Math.abs(Math.cos(ry * Math.PI / 180))) / 2;
      halfH = PHONE.h * scale / 2;
      refreshField();
    };
    size();
    addEventListener('resize', () => { size(); refreshField(); });
    document.addEventListener('visibilitychange', syncLoop);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        syncLoop();
      }).observe(turn);
    }
    refreshField();
  }

  /* ---------- Choose Who Gets Through (FLIP Chip Animation) ---------- */

  function flashTb(tb, swap) {
    if (reduceMotion) { swap(); return; }
    tb.classList.remove('is-refreshing');
    void tb.offsetWidth;
    tb.classList.add('is-refreshing');
    setTimeout(swap, 110);
  }

  // Every sender also exists as a paper slip behind the display. Held slips
  // rest out of focus; chosen ones come sharp and slide into the screen.
  function wireSlips(host, chips, on) {
    const layer = document.createElement('div');
    layer.className = 'waiting';
    layer.setAttribute('aria-hidden', 'true');
    // Position as a share of the display: x is the side it peeks out from.
    const SPOTS = [
      [-1, -0.36, -5], [1, -0.38, 4], [-1, -0.02, 3], [1, -0.2, 5],
      [-1, -0.22, -4], [1, 0.08, -3], [-1, 0.16, 4], [1, 0.33, 3],
    ];
    const slips = new Map();
    chips.forEach((c, i) => {
      const el = document.createElement('div');
      el.className = 'slip';
      el.dataset.side = SPOTS[i][0] < 0 ? 'left' : 'right';
      el.innerHTML = CHIP_ICONS[c.dataset.icon] + '<span><b></b><span></span></span>';
      $('b', el).textContent = c.dataset.name;
      $('span span', el).textContent = c.dataset.msg;
      layer.append(el);
      slips.set(c, el);
    });
    host.prepend(layer);

    let spread = [0, 0]; // left, right
    let tall = 0;
    let started = reduceMotion;
    const pose = (i, out = 0, scale = 1) => {
      const [side, y, turn] = SPOTS[i];
      return `translate(${(side * (spread[side < 0 ? 0 : 1] + out)).toFixed(1)}px, ${(y * tall).toFixed(1)}px) rotate(${turn}deg) scale(${scale})`;
    };
    const resting = (i) => ({ opacity: 0.5, filter: 'blur(2.6px)', transform: pose(i, 0, 0.94) });
    const inside = (i) => ({ opacity: 0, filter: 'blur(0px)', transform: `translate(0, ${(SPOTS[i][1] * tall * 0.5).toFixed(1)}px) rotate(0deg) scale(0.8)` });

    function settle(c) {
      const i = chips.indexOf(c);
      Object.assign(slips.get(c).style, on(c) ? inside(i) : resting(i));
    }

    function layout() {
      const box = $('.tb', host).offsetWidth;
      if (!box) return;
      const slip = layer.firstChild.offsetWidth;
      // Let most of each slip show, without reaching the trays or the screen edge.
      const area = host.getBoundingClientRect();
      const middle = area.left + area.width / 2;
      const copy = $('.bins', host.parentElement).getBoundingClientRect();
      const beside = copy.right < area.left + 1;
      const limits = [middle - (beside ? copy.right + 18 : 5), root.clientWidth - middle - 5];
      spread = limits.map((room) => Math.max(0, Math.min(box / 2 + slip * 0.2, room - slip / 2)));
      tall = box * 508 / 340;
      if (started) chips.forEach(settle);
    }

    function animate(el, frames, options) {
      const now = getComputedStyle(el);
      const from = { opacity: now.opacity, filter: now.filter === 'none' ? 'blur(0px)' : now.filter, transform: now.transform, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' };
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([from, ...frames], options);
    }

    function move(c) {
      const i = chips.indexOf(c);
      const el = slips.get(c);
      if (reduceMotion || !started || !el.animate) return started && settle(c);
      const sharp = { opacity: 1, filter: 'blur(0px)' };
      if (on(c)) {
        animate(el, [
          { ...sharp, transform: pose(i, 6, 1), offset: 0.34, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' },
          { ...inside(i), opacity: 1, offset: 0.92 },
          inside(i),
        ], { duration: 620 });
      } else {
        animate(el, [
          { ...sharp, transform: pose(i, 14, 1), offset: 0.3, easing: 'linear' },
          { ...sharp, transform: pose(i, 14, 1), offset: 0.48, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
          resting(i),
        ], { duration: 1500 });
      }
      settle(c);
    }

    // First sight: the messages arrive sharp and loud, then lose focus one by one.
    function arrive() {
      started = true;
      layout();
      chips.filter((c) => !on(c)).forEach((c, n) => {
        const i = chips.indexOf(c);
        slips.get(c).animate([
          { opacity: 0, filter: 'blur(0px)', transform: pose(i, -70, 0.9), easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
          { opacity: 1, filter: 'blur(0px)', transform: pose(i, 16, 1.02), offset: 0.24 },
          { opacity: 1, filter: 'blur(0px)', transform: pose(i, 16, 1.02), offset: 0.5, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
          resting(i),
        ], { duration: 2300, delay: n * 110, fill: 'backwards' });
      });
    }

    layout();
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(host);
    if (!started) {
      const seen = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        arrive();
      }, { threshold: 0.5 });
      seen.observe($('.tb', host));
    }
    return { move };
  }

  function wireHeld() {
    const bins = $('#heldList');
    if (!bins) return;
    const sec = bins.closest('section');
    const tb = $('.tb', sec);
    const lists = { true: $('[data-bin="true"]', bins), false: $('[data-bin="false"]', bins) };
    const num = $('[data-held="num"]', sec);
    const notes = $('[data-held="list"]', sec);
    const count = $('[data-held="count"]', sec);
    const nThrough = $('[data-held="n-through"]', sec);
    const nHeld = $('[data-held="n-held"]', sec);
    const ratioEl = $('[data-held="ratio"]', sec);
    const badge = $('.tb__nav b', sec);
    const chips = $$('.chip', bins);
    const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const on = (c) => c.getAttribute('aria-pressed') === 'true';

    chips.forEach((c) => {
      const ico = $('.chip__ico', c);
      if (ico && CHIP_ICONS[c.dataset.icon]) ico.innerHTML = CHIP_ICONS[c.dataset.icon];
    });

    const slips = wireSlips($('.split__device', sec), chips, on);

    function render() {
      const through = chips.filter(on).sort((a, b) => a.dataset.i - b.dataset.i);
      const throughTotal = through.reduce((n, c) => n + Number(c.dataset.count), 0);
      const held = chips.filter((c) => !on(c)).reduce((n, c) => n + Number(c.dataset.count), 0);
      const ratio = Math.round((held / Math.max(1, held + throughTotal)) * 100);

      num.textContent = String(through.length).padStart(2, '0');
      nThrough.textContent = through.length;
      nHeld.textContent = held;
      if (ratioEl) ratioEl.textContent = `${ratio}% quiet`;
      badge.textContent = through.length;
      badge.hidden = !through.length;

      notes.innerHTML = through.length
        ? through.slice(0, 3).map((c) => {
            const svg = CHIP_ICONS[c.dataset.icon] || CHIP_ICONS.comment;
            return `<div class="tb__note">${svg}<span>${esc(c.dataset.name)}: ${esc(c.dataset.msg)}<small>${esc(c.dataset.ago)}</small></span></div>`;
          }).join('') + (through.length > 3 ? `<p class="tb__empty">+${through.length - 3} more from people you chose</p>` : '')
        : '<p class="tb__empty">Nothing gets through. Enjoy the quiet.</p>';
      count.textContent = held ? `${held} held · next check 5:00 PM` : 'Nothing held. Everything gets through.';
    }

    chips.forEach((c) => c.addEventListener('click', () => {
      const to = !on(c);
      const firstRect = c.getBoundingClientRect();

      c.setAttribute('aria-pressed', String(to));
      const stateGlyph = $('.chip__state', c);
      if (stateGlyph) stateGlyph.textContent = to ? '×' : '+';

      const list = lists[to];
      const li = c.parentElement;
      const after = [...list.children].find((x) => Number($('.chip', x).dataset.i) > Number(c.dataset.i));
      list.insertBefore(li, after || null);

      if (!reduceMotion && c.animate) {
        const lastRect = c.getBoundingClientRect();
        const dx = firstRect.left - lastRect.left;
        const dy = firstRect.top - lastRect.top;
        c.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(0.97)` },
            { transform: 'translate(0, 0) scale(1)' },
          ],
          { duration: 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
      }

      c.focus();
      slips.move(c);
      flashTb(tb, render);
    }));
    render();
  }

  /* ---------- Macro CMF Light Comparison (Direct sun vs. Dark room) ---------- */

  function wireCraftLight() {
    const card = $('#craftLight');
    if (!card) return;
    const btns = $$('.light-switch__btn', card);
    const dynamicText = $$('[data-sun][data-dark]', card);

    function setMode(mode) {
      card.dataset.lightMode = mode;
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      dynamicText.forEach((el) => {
        el.textContent = mode === 'dark' ? el.dataset.dark : el.dataset.sun;
      });
    }

    btns.forEach((b) => {
      b.addEventListener('click', () => setMode(b.dataset.mode));
    });
  }

  /* ---------- Interactive Exploded 6.40 mm Hardware Stack ---------- */

  function wireStack() {
    const stack = $('#hwStack');
    if (!stack) return;
    const modeBtns = $$('[data-stack-state]', stack);
    const plates = $$('.stack-plate', stack);
    const rows = $$('.stack__row', stack);
    const captionEl = $('[data-stack-caption]', stack);
    const defaultCaption = 'Five layers · 6.40 mm total';

    let locked = null;

    function setState(state) {
      stack.dataset.state = state;
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stackState === state)));
      if (state === 'assembled') {
        locked = null;
        highlight(null);
      }
    }

    function highlight(idx) {
      const active = idx !== null && idx !== undefined ? String(idx) : null;
      stack.classList.toggle('has-active', active !== null);
      plates.forEach((p) => p.classList.toggle('is-active', p.dataset.layer === active));
      rows.forEach((r) => r.classList.toggle('is-active', r.dataset.layer === active));

      if (captionEl) {
        const row = active !== null ? rows.find((r) => r.dataset.layer === active) : null;
        captionEl.textContent = row ? row.dataset.desc : defaultCaption;
      }
    }

    modeBtns.forEach((b) => {
      b.addEventListener('click', () => setState(b.dataset.stackState));
    });

    const bindItem = (el) => {
      const idx = el.dataset.layer;
      el.addEventListener('mouseenter', () => {
        if (stack.dataset.state === 'exploded' && locked === null) highlight(idx);
      });
      el.addEventListener('mouseleave', () => {
        if (locked === null) highlight(null);
      });
      el.addEventListener('focus', () => {
        if (stack.dataset.state === 'assembled') setState('exploded');
        if (locked === null) highlight(idx);
      });
      el.addEventListener('blur', () => {
        if (locked === null) highlight(null);
      });
      el.addEventListener('click', () => {
        if (stack.dataset.state === 'assembled') {
          setState('exploded');
          locked = idx;
          highlight(idx);
          return;
        }
        locked = locked === idx ? null : idx;
        highlight(locked);
      });
    };

    plates.forEach(bindItem);
    rows.forEach(bindItem);
  }

  /* ---------- Interactive Sea-Blue Engineering Drawing ---------- */

  function wireDrawing() {
    const frame = $('#drawingFrame');
    const sheet = $('.drawing__svg', frame);
    if (!sheet) return;

    const mobileMq = matchMedia('(max-width: 799px)');
    const tabs = $$('[data-dw-view]');
    const VIEWS = {
      front: '18 32 492 648',
      side: '518 32 252 648',
      back: '756 32 420 648',
      full: '11 11 1178 808',
    };
    let activeView = 'front';

    function applyView(view) {
      activeView = VIEWS[view] ? view : 'front';
      if (mobileMq.matches) {
        sheet.setAttribute('viewBox', VIEWS[activeView]);
        frame.dataset.view = activeView;
        frame.scrollLeft = 0;
      } else {
        sheet.setAttribute('viewBox', VIEWS.full);
        delete frame.dataset.view;
      }
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.dwView === activeView)));
    }

    tabs.forEach((t) => {
      t.addEventListener('click', () => applyView(t.dataset.dwView));
    });
    mobileMq.addEventListener('change', () => applyView(activeView));
    applyView(activeView);

    let lockedNote = null;
    const setHighlight = (n) => {
      $$('[data-note]', sheet).forEach((el) => {
        el.classList.toggle('is-active', n !== null && el.dataset.note === String(n));
      });
    };

    $$('.dw-callout, .dw-note-row', sheet).forEach((el) => {
      const n = el.dataset.note;
      el.addEventListener('mouseenter', () => { if (!lockedNote) setHighlight(n); });
      el.addEventListener('mouseleave', () => { if (!lockedNote) setHighlight(null); });
      el.addEventListener('click', () => {
        lockedNote = lockedNote === n ? null : n;
        setHighlight(lockedNote);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          lockedNote = lockedNote === n ? null : n;
          setHighlight(lockedNote);
        }
      });
    });

    // Skip SVG draw-in hide on mobile so the orthographic views render instantly at 100% contrast
    if (reduceMotion || mobileMq.matches || !('IntersectionObserver' in window)) return;
    let view = -1;
    for (const part of sheet.children) {
      if (part.matches('.dw-body')) view++;
      if (view < 0) continue;
      const stroke = part.matches('.dw-line, .dw-thin') && part.getTotalLength;
      part.dataset.ink = stroke ? 'stroke' : 'detail';
      const delay = 80 + view * 120;
      if (stroke) {
        const length = part.getTotalLength() + 1;
        part.style.setProperty('--length', length);
        part.style.setProperty('--time', Math.min(540, Math.max(160, length * 1.2)) + 'ms');
      }
      part.style.setProperty('--start', (stroke ? delay : delay + 260) + 'ms');
    }
    frame.classList.add('draft-ready');
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      frame.classList.add('draft-enter');
    }, { threshold: 0.08 });
    observer.observe(frame);
  }

  /* ---------- Grand Watchmaker 24-Hour Orbital Dial ----------
     - Direct transform writes (no inherited CSS variables)
     - Authentic static e-ink clock: ONLY updates on e-ink refresh when crossing a moment
     - Multi-touch-safe 1:1 pointer drag with exponential-decay momentum coasting */

  function wireDay() {
    const daySection = $('#day');
    const daySky = $('#daySky');
    const day = $('.day');
    if (!day) return;
    const dial = $('#dial');
    const ticksHost = $('#dialTicks');
    const dayPhaseText = $('#dayPhaseText');
    const daySteps = $$('.day__step', day);
    const marks = $$('.dial__mark', day);
    const pips = $$('.day__pip', day);
    const views = $$('.tb__view', day);
    const tb = $('.tb', day);
    const clock = $('.tb__clock', day);
    const focusPill = $('.tb__focus-pill', day);
    const navBar = $('.tb__nav', day);
    const navBadge = $('.tb__nav b', day);
    const sun = $('#dialSun');
    const orb = $('#dialOrb');
    const lit = $('.dial__lit', day);
    const playback = $('[data-playback]', day);
    const captions = $('.day__steps', day);

    // 72 precision watchmaker ticks (every 20 min, medium on hours, major on cardinals)
    if (ticksHost) {
      const ns = 'http://www.w3.org/2000/svg';
      for (let i = 0; i < 72; i++) {
        const rad = ((i / 72) * 360 + 90) * (Math.PI / 180);
        const major = i % 18 === 0;
        const hour = i % 3 === 0;
        const r1 = 254;
        const r2 = major ? 236 : hour ? 243 : 248;
        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', (340 + r1 * Math.cos(rad)).toFixed(1));
        line.setAttribute('y1', (340 + r1 * Math.sin(rad)).toFixed(1));
        line.setAttribute('x2', (340 + r2 * Math.cos(rad)).toFixed(1));
        line.setAttribute('y2', (340 + r2 * Math.sin(rad)).toFixed(1));
        if (major) line.classList.add('is-major');
        else if (hour) line.classList.add('is-hour');
        ticksHost.appendChild(line);
      }
    }

    // Stacked 6.4mm graphite side slices (lighter slice count on mobile, identical total Z-depth)
    const shot = $('.tb3d', day);
    const SLICES = desktop.matches ? 16 : 5;
    const layers = document.createDocumentFragment();
    for (let k = 0; k <= SLICES; k++) {
      const el = document.createElement('div');
      el.className = 'tb__layer' + (k === SLICES ? ' tb__layer--chamfer' : '');
      const zSlot = k === SLICES ? 15.75 : (k / SLICES) * 16;
      el.style.setProperty('--k', zSlot.toFixed(2));
      el.style.setProperty('--t', (k / SLICES).toFixed(3));
      layers.appendChild(el);
    }
    shot.insertBefore(layers, tb);

    const TILTS = [[13, 18], [9, 11], [15, 6], [10, 15], [17, 21]];
    // Light through the day: [hour, dawn, day, gold, night]. Values between rows are blended.
    const LIGHT = [
      [0, 0, 0, 0, 1], [4.5, 0, 0, 0, 1], [6, 0.65, 0, 0, 0.35], [7, 1, 0.1, 0, 0],
      [9.25, 0.3, 0.8, 0, 0], [12, 0, 1, 0, 0], [14.5, 0, 0.95, 0.1, 0], [17, 0, 0.4, 0.75, 0],
      [18.5, 0, 0, 1, 0], [20, 0, 0, 0.3, 0.7], [21.5, 0, 0, 0, 1], [24, 0, 0, 0, 1],
    ];
    const skies = $$('.sky', daySky);
    const panes = $$('.sky-pane', daySky);
    const skyWindow = $('.sky-window', daySky);
    const [warmTint, dimTint, sideShade] = $$('.tb__light i', tb);
    const castShadow = $('.tb__shadow', day);

    // Half a degree is two minutes of sun: too small to see, and it spares
    // repainting the full-width light on every frame.
    let litAt = -1;
    function lightRoom(clockDeg) {
      if (Math.abs(clockDeg - litAt) < 0.5) return;
      litAt = clockDeg;
      const hour = clockDeg / 15;
      const k = Math.max(1, LIGHT.findIndex((row) => row[0] >= hour));
      const a = LIGHT[k - 1];
      const b = LIGHT[k];
      const t = (hour - a[0]) / (b[0] - a[0]);
      const [dawn, noon, gold, night] = [1, 2, 3, 4].map((n) => lerp(a[n], b[n], t));
      [dawn, noon, gold, night].forEach((v, n) => { skies[n].style.opacity = v.toFixed(3); });
      [Math.min(1, dawn + gold), noon, night].forEach((v, n) => { panes[n].style.opacity = v.toFixed(3); });

      // The sun's side of the ring: -1 left, 1 right. Light lands opposite, longer when it is low.
      const rad = (clockDeg * Math.PI) / 180;
      const side = -Math.sin(rad);
      const low = side * side;
      skyWindow.style.transform = `translate3d(${(-side * 9).toFixed(2)}%, ${(low * 5).toFixed(2)}%, 0) skewX(${(side * 24).toFixed(2)}deg) scale(${(1 + low * 0.12).toFixed(3)}, ${(1 - low * 0.1).toFixed(3)})`;
      castShadow.style.transform = `translateZ(-2px) translate(${(-side * 17 + 3).toFixed(2)}%, ${(10 - low * 4).toFixed(2)}%)`;
      castShadow.style.opacity = (1 - night * 0.45).toFixed(3);
      warmTint.style.opacity = (dawn * 0.26 + gold * 0.5).toFixed(3);
      dimTint.style.opacity = (night * 0.16).toFixed(3);
      sideShade.style.opacity = (low * 0.5 * (1 - night)).toFixed(3);
      sideShade.style.transform = `translateX(${(side * 25).toFixed(2)}%)`;
    }

    const applyAtmosphere = (i) => {
      shot.style.setProperty('--tilt-x', TILTS[i][0] + 'deg');
      shot.style.setProperty('--tilt-y', TILTS[i][1] + 'deg');
      if (dayPhaseText) {
        dayPhaseText.textContent = `${daySteps[i].dataset.phase} · ${daySteps[i].dataset.time}`;
      }
    };

    const deg = (i) => {
      const [h, m] = daySteps[i].dataset.time.split(':').map(Number);
      return ((h + m / 60) / 24) * 360;
    };
    const FIRST = deg(0);
    const moments = daySteps.map((_, i) => (deg(i) - FIRST + 360) % 360);
    const cycleMs = 36000;

    let current = 0;
    let swapTimer = 0;
    let angle = 0;

    // Move ONLY the orbital sun/arc — NEVER tick the e-ink clock continuously!
    function place(progress) {
      angle = ((progress % 360) + 360) % 360;
      const clockDeg = (FIRST + angle) % 360;
      sun.style.transform = `rotate(${clockDeg.toFixed(2)}deg)`;
      orb.style.transform = `rotate(${(-clockDeg).toFixed(2)}deg)`;
      lit.style.strokeDasharray = `${angle.toFixed(2)} 360`;
      const isNightTime = clockDeg < 90 || clockDeg > 285;
      dial.classList.toggle('is-night', isNightTime);
      lightRoom(clockDeg);
    }

    // Authentic e-ink update: clock & view swap together ONLY on the refresh frame
    function draw(i) {
      views.forEach((v, k) => v.classList.toggle('is-on', k === i));
      if (clock) clock.textContent = daySteps[i].dataset.screenTime;
      const isFocus = i === 2;
      if (focusPill) focusPill.hidden = !isFocus;
      if (navBadge) navBadge.hidden = isFocus;
      if (navBar) navBar.dataset.tab = daySteps[i].dataset.tab;
      tb.classList.toggle('is-night', daySteps[i].dataset.tab === 'none');
    }

    function show(i, instant = false) {
      if (i === current) return;
      current = i;
      daySteps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      marks.forEach((m, k) => {
        m.setAttribute('aria-pressed', String(k === i));
        m.tabIndex = k === i ? 0 : -1;
      });
      pips.forEach((p, k) => {
        p.classList.toggle('is-on', k === i);
        p.classList.toggle('is-past', k < i);
        p.setAttribute('aria-pressed', String(k === i));
      });
      applyAtmosphere(i);
      clearTimeout(swapTimer);
      if (reduceMotion || instant) return draw(i);
      tb.classList.remove('is-refreshing');
      void tb.offsetWidth;
      tb.classList.add('is-refreshing');
      swapTimer = setTimeout(() => draw(current), 110);
    }

    function momentForAngle(a) {
      return moments.reduce((idx, start, i) => (a >= start ? i : idx), 0);
    }

    function selectMoment(i, instant = false) {
      cancelMomentum();
      show(i, instant);
      if (reduceMotion || instant) return place(moments[i]);
      // Carry the sun, and its light, round to the chosen hour the short way.
      const from = angle;
      const delta = shortestDelta(from, moments[i]);
      const start = performance.now();
      const duration = 520 + Math.abs(delta) * 3.2;
      const glide = (now) => {
        const t = clamp((now - start) / duration);
        place(t < 1 ? from + delta * (1 - (1 - t) ** 3) : moments[i]);
        momentumRaf = t < 1 ? requestAnimationFrame(glide) : 0;
      };
      momentumRaf = requestAnimationFrame(glide);
    }

    const go = (d, instant = false) => selectMoment((current + d + daySteps.length) % daySteps.length, instant);

    let paused = reduceMotion;
    let inView = false;
    let frame = 0;
    let previousTime = null;

    function advance(time) {
      if (previousTime !== null) {
        place(angle + ((time - previousTime) * 360) / cycleMs);
        const idx = momentForAngle(angle);
        if (idx !== current) show(idx);
      }
      previousTime = time;
      frame = requestAnimationFrame(advance);
    }

    function syncPlayback() {
      cancelAnimationFrame(frame);
      previousTime = null;
      if (inView && !document.hidden && !paused) {
        frame = requestAnimationFrame(advance);
      }
      playback.setAttribute('aria-label', paused ? 'Play day' : 'Pause day');
      playback.dataset.paused = String(paused);
      captions.setAttribute('aria-live', paused ? 'polite' : 'off');
    }

    function stop() {
      paused = true;
      syncPlayback();
    }

    // 1:1 Pointer Drag + Multi-Touch Guard + Velocity-Projected Momentum Coast (Emil gestures skill)
    let dragging = false;
    let activePointerId = null;
    let velocitySamples = [];
    let momentumRaf = 0;

    function cancelMomentum() {
      if (momentumRaf) {
        cancelAnimationFrame(momentumRaf);
        momentumRaf = 0;
      }
    }

    function angleFromPointer(e) {
      const rect = dial.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const clockDeg = ((Math.atan2(-dx, dy) * 180) / Math.PI + 360) % 360;
      return (clockDeg - FIRST + 360) % 360;
    }

    function shortestDelta(from, to) {
      let d = ((to - from + 540) % 360) - 180;
      return d;
    }

    function scrubFromPointer(e) {
      const prog = angleFromPointer(e);
      const now = performance.now();
      velocitySamples.push({ a: prog, t: now });
      if (velocitySamples.length > 6) velocitySamples.shift();
      place(prog);
      const idx = momentForAngle(prog);
      if (idx !== current) show(idx);
    }

    function startMomentum(velDegPerMs) {
      if (reduceMotion || Math.abs(velDegPerMs) < 0.04) return;
      let v = clamp(velDegPerMs, -0.65, 0.65);
      let lastT = performance.now();
      const tick = (now) => {
        const dt = Math.min(32, now - lastT);
        lastT = now;
        place(angle + v * dt);
        const idx = momentForAngle(angle);
        if (idx !== current) show(idx);
        v *= Math.pow(0.92, dt / 16);
        if (Math.abs(v) > 0.008) {
          momentumRaf = requestAnimationFrame(tick);
        } else {
          momentumRaf = 0;
        }
      };
      momentumRaf = requestAnimationFrame(tick);
    }

    dial.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || dragging) return; // multi-touch guard
      // On touchscreens, only capture drag from the sun/moon knob so normal vertical swipes scroll freely
      if (e.pointerType === 'touch' && !e.target.closest('#dialOrb')) return;
      cancelMomentum();
      dragging = true;
      activePointerId = e.pointerId;
      velocitySamples = [];
      stop();
      dial.classList.add('is-dragging');
      dial.setPointerCapture(e.pointerId);
      scrubFromPointer(e);
    });

    dial.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      scrubFromPointer(e);
    });

    const endDrag = (e) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      dragging = false;
      activePointerId = null;
      dial.classList.remove('is-dragging');
      if (velocitySamples.length >= 2) {
        const first = velocitySamples[0];
        const last = velocitySamples[velocitySamples.length - 1];
        const dt = Math.max(8, last.t - first.t);
        const vel = shortestDelta(first.a, last.a) / dt;
        startMomentum(vel);
      }
      velocitySamples = [];
    };
    dial.addEventListener('pointerup', endDrag);
    dial.addEventListener('pointercancel', endDrag);

    playback.addEventListener('click', () => {
      cancelMomentum();
      paused = !paused;
      syncPlayback();
    });
    document.addEventListener('visibilitychange', syncPlayback);

    marks.forEach((m, k) => {
      m.addEventListener('click', () => { stop(); selectMoment(k); });
      m.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        stop();
        go(d, true); // keyboard arrow nav switches immediately (Emil remove-animations)
        marks[current].focus();
      });
    });

    pips.forEach((p, k) => {
      p.addEventListener('click', () => { stop(); selectMoment(k); });
    });

    $$('[data-go]', day).forEach((b) => b.addEventListener('click', () => { stop(); go(Number(b.dataset.go)); }));
    tb.addEventListener('animationend', () => tb.classList.remove('is-refreshing'));

    day.classList.add('day--ready');
    applyAtmosphere(0);
    place(0);
    draw(0);
    marks.forEach((m, k) => { m.tabIndex = k === 0 ? 0 : -1; });
    syncPlayback();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.intersectionRatio >= 0.2;
        syncPlayback();
      }, { threshold: 0.2 }).observe(daySection);
    }
  }

  /* ---------- Closing scene: the opening phone, at rest ---------- */

  function wireRest() {
    const host = $('#rest');
    const section = host?.closest('.cta');
    if (!host || !('IntersectionObserver' in window)) return;

    function mount() {
      const plane = document.createElement('div');
      plane.className = 'rest__plane';
      [26, 62, 106, 158, 218, 286].forEach((out, n) => {
        const ring = document.createElement('i');
        ring.className = 'rest__ring';
        ring.style.cssText = `--out:${out}px;--n:${n};--faint:${(0.34 * (1 - n / 6.6)).toFixed(3)}`;
        plane.append(ring);
      });
      const shadow = document.createElement('div');
      shadow.className = 'rest__shadow';
      const body = document.createElement('div');
      body.className = 'rest__phone';
      const core = document.createElement('div');
      core.className = 'rest__core';

      const copy = clonePhone();
      const tb = $('.day .tb').cloneNode(true);
      tb.className = 'tb';
      $$('.tb__view:not([data-view="4"]), .tb__nav, .tb__flash, .tb__focus-pill, .tb__light', tb).forEach((el) => el.remove());
      $('.tb__view', tb).classList.add('is-on');
      $('.tb__view', tb).innerHTML = '<p class="tb__quote">Nothing needs you <em>right now.</em></p>';
      $('.tb__clock', tb).textContent = '9:41 PM';
      $('.phone__tbface', copy).replaceChildren(tb);
      body.append(core, copy);
      plane.append(shadow, body);
      host.append(plane);

      const size = () => {
        // The tilted phone covers about 670 x 575 at full size. On wide screens it
        // may use the space above and below its row.
        const spare = innerWidth >= 820 ? 100 : 30;
        const s = Math.min(host.clientWidth / 670, (host.clientHeight + spare) / 575, 0.94);
        plane.style.transform = `rotateX(50deg) rotateZ(-27deg) scale3d(${s}, ${s}, ${s})`;
      };
      size();
      new ResizeObserver(size).observe(host);
    }

    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      mount();
      if (reduceMotion) return;
      section.classList.add('is-waiting');
      const seen = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        section.classList.replace('is-waiting', 'is-settling');
      }, { threshold: 0.45 });
      seen.observe(host);
    }, { rootMargin: '70% 0px' });
    near.observe(section);
  }

  /* ---------- Integrations Interactive E-Ink Glance Preview (Domain-Authentic Artifacts) ---------- */

  function wireIntegrations() {
    const list = $('#integrationsList');
    const builtin = $('#builtinList');
    const card = $('#intCard');
    if (!list || !card) return;

    const rainGlyph = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.8 15.25h10a3.2 3.2 0 0 0 .35-6.37 4.65 4.65 0 0 0-9.05-.8 3.65 3.65 0 0 0-1.3 7.17Z"/><path d="M8.5 18l-1 2.75M12.5 18l-1 2.75M16.5 18l-1 2.75"/></svg>';

    const samples = [
      // 0..4: Personal widgets users create — pure, realistic e-paper screens (zero tech/plumbing meta labels on glass)
      {
        source: '6:10 PM',
        tag: '14 days',
        night: false,
        footLeft: 'Good service',
        footRight: 'MTA',
        html: `<div class="int-art int-art--transit">
          <p class="int-card__kicker">L · Brooklyn-bound</p>
          <div class="int-art__pill"><span>1st Ave</span><em>8 min walk</em><strong>Leave in 6 min</strong></div>
          <ul class="int-art__list">
            <li><b>18:14</b><span>In 4 min</span></li>
            <li><b>18:21</b><span>In 11 min</span></li>
            <li><b>18:29</b><span>In 19 min</span></li>
          </ul>
        </div>`,
      },
      {
        source: '6:10 PM',
        tag: '14 days',
        night: false,
        footLeft: 'All windows closed',
        footRight: 'Home',
        html: `<div class="int-art int-art--home">
          <div>
            <p class="int-card__kicker">Living room</p>
            <p class="int-card__big">71°</p>
            <p class="int-card__sub">Eco · 70° target</p>
          </div>
          <ul class="int-art__kv">
            <li><span>Front door</span><b>Locked</b></li>
            <li><span>Washer</span><b>18m left</b></li>
            <li><span>Solar</span><b>3.4 kW</b></li>
          </ul>
        </div>`,
      },
      {
        source: '3:42 PM',
        tag: '14 days',
        night: false,
        footLeft: '2 other runs active',
        footRight: 'Mac Studio',
        html: `<div class="int-art int-art--agent">
          <p class="int-card__kicker">tidbit-web · main</p>
          <div class="int-art__pill"><span>Waiting · 2m</span><em>Claude</em><strong>Push 3 commits to main?</strong></div>
          <ul class="int-art__kv">
            <li><span>Diff</span><b>+142 / −38 · 4 files</b></li>
            <li><span>Checks</span><b>18 / 18 passed</b></li>
          </ul>
        </div>`,
      },
      {
        source: '8:40 PM',
        tag: '14 days',
        night: false,
        footLeft: '2 more saved',
        footRight: '6 min read',
        html: `<div class="int-art int-art--rss">
          <p class="int-card__kicker">Reading list</p>
          <p class="int-card__big" style="font-size:calc(38 * var(--u))">Field Notes</p>
          <p class="int-card__sub">Issue 42 · Quiet tools for noisy desks</p>
          <p class="int-card__meta">Next · Craig Mod, Roden</p>
        </div>`,
      },
      {
        source: '11:00 PM',
        tag: '14 days',
        night: true,
        footLeft: 'Quiet until 7:00 AM',
        footRight: '58° clear',
        html: `<div class="int-art int-art--quote">
          <p class="int-card__big">Enough <em>for today.</em></p>
          <p class="int-card__meta">Tomorrow · 7:30 AM Run</p>
        </div>`,
      },
      // 5..9: Secondary built-in widgets
      {
        source: '9:41 AM',
        tag: '14 days',
        night: false,
        footLeft: '3 left today',
        footRight: 'Thursday',
        html: `<div class="int-art int-art--cal">
          <div class="int-art__pill"><span>Next · 11:30</span><em>Studio B</em><strong>Client Meeting</strong></div>
          <ul class="int-art__list">
            <li><b>14:30</b><span>Project Review</span></li>
            <li><b>16:00</b><span>Team Coffee</span></li>
          </ul>
        </div>`,
      },
      {
        source: '9:41 AM',
        tag: '14 days',
        night: false,
        footLeft: 'Take a light jacket',
        footRight: '51°–66°',
        html: `<div class="int-art int-art--weather">
          <div>
            <p class="int-card__kicker">New York</p>
            <p class="int-card__big">58°</p>
            <p class="int-card__sub">Rain after 4 pm</p>
          </div>
          <span class="int-art__dither" aria-hidden="true">${rainGlyph}</span>
        </div>`,
      },
      {
        source: '9:41 AM',
        tag: '14 days',
        night: false,
        footLeft: 'AirPods Pro',
        footRight: '1 of 3',
        html: `<div class="int-art int-art--spotify">
          <img class="int-art__cover" src="images/cover-midnight-city.png" alt="" width="88" height="88">
          <div>
            <p class="int-card__big" style="font-size:calc(30 * var(--u))">Midnight City</p>
            <p class="int-card__sub">M83</p>
            <p class="int-card__meta">Hurry Up, We’re Dreaming</p>
          </div>
        </div>`,
      },
      {
        source: '9:41 AM',
        tag: '14 days',
        night: false,
        footLeft: '3 tasks today',
        footRight: '1 done',
        html: `<div class="int-art int-art--todo">
          <p class="int-card__kicker">Top task</p>
          <p class="int-card__sub" style="font-size:calc(21 * var(--u))">Draft the proposal</p>
          <div class="int-art__prog"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <ul class="int-art__list">
            <li><b>14:00</b><span>Send revised specs</span></li>
            <li><b>17:00</b><span>Book flights</span></li>
          </ul>
        </div>`,
      },
      {
        source: '9:41 AM',
        tag: '14 days',
        night: false,
        footLeft: 'Next at 5:20 PM',
        footRight: 'Today',
        html: `<div class="int-art int-art--rem">
          <p class="int-card__kicker">Reminders</p>
          <p class="int-card__big">02</p>
          <ul class="int-art__list">
            <li><b>17:20</b><span>Leave for the station</span></li>
            <li><b>19:00</b><span>Call Mom before dinner</span></li>
          </ul>
        </div>`,
      },
    ];

    const sourceEl = $('#intSource');
    const tagEl = $('#intTag');
    const bodyEl = $('#intBody');
    const footLeftEl = $('#intFootLeft');
    const footRightEl = $('#intFootRight');
    const triggers = [...$$('li[data-int]', list), ...(builtin ? $$('button[data-int]', builtin) : [])];
    let current = 0;

    function select(idx, instant = false) {
      if (idx === current) return;
      current = idx;
      triggers.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.int) === idx));
      const s = samples[idx];
      if (!s) return;
      const apply = () => {
        sourceEl.textContent = s.source;
        tagEl.textContent = s.tag;
        if (bodyEl) bodyEl.innerHTML = s.html;
        if (footLeftEl) footLeftEl.textContent = s.footLeft;
        if (footRightEl) footRightEl.textContent = s.footRight;
        card.classList.toggle('is-night', Boolean(s.night));
      };
      if (reduceMotion || instant) return apply();
      card.classList.remove('is-refreshing');
      void card.offsetWidth;
      card.classList.add('is-refreshing');
      setTimeout(apply, 95);
    }

    triggers.forEach((el) => {
      const idx = Number(el.dataset.int);
      el.addEventListener('mouseenter', () => select(idx));
      el.addEventListener('focus', () => select(idx, true));
      el.addEventListener('click', () => select(idx));
      if (el.tagName !== 'BUTTON') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select(idx);
          }
        });
      }
    });
  }

  /* ---------- Mobile Horizontal Snap-Scroll Rail Indicators ---------- */

  function wireCarousels() {
    $$('[data-rail-dots]').forEach((dotsHost) => {
      const rail = $(dotsHost.dataset.railDots);
      if (!rail) return;
      const items = [...rail.children];
      if (items.length < 2) return;

      const frag = document.createDocumentFragment();
      const dots = items.map((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rail-dot';
        btn.setAttribute('aria-label', `Show item ${idx + 1} of ${items.length}`);
        if (idx === 0) btn.setAttribute('aria-current', 'true');
        btn.addEventListener('click', () => {
          item.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
        });
        frag.appendChild(btn);
        return btn;
      });
      dotsHost.appendChild(frag);

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const idx = items.indexOf(entry.target);
            if (idx < 0) return;
            dots.forEach((d, k) => {
              if (k === idx) d.setAttribute('aria-current', 'true');
              else d.removeAttribute('aria-current');
            });
          });
        }, { root: rail, threshold: 0.6 });
        items.forEach((item) => io.observe(item));
      }
    });
  }

  /* ---------- Mobile Section Menu ---------- */

  function wireSectionMenu() {
    const toggle = $('.nav__toggle', nav);
    if (!toggle) return;
    const close = () => toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    });
    document.addEventListener('click', (event) => {
      if (!toggle.contains(event.target)) close();
    });
    nav.addEventListener('focusout', (event) => {
      if (!nav.contains(event.relatedTarget)) close();
    });
    nav.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        close();
        toggle.focus();
      }
    });
    desktop.addEventListener('change', close);
  }

  /* ---------- Init ---------- */

  const sbw = () => root.style.setProperty('--sbw', (innerWidth - document.documentElement.clientWidth) + 'px');
  sbw();
  addEventListener('resize', sbw);

  const yearEl = $('#footerYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  buildEdges();
  buildTbSide();
  tickClock();
  setInterval(tickClock, 20000);
  wireTourRail();
  wireCarousels();
  wireSectionMenu();
  wireHowItWorks();
  wireDay();
  wireHeld();
  wireRest();
  wireCraftLight();
  wireStack();
  wireDrawing();
  wireIntegrations();
  wireCalmField();

  demo.addEventListener('load', onDemoReady);
  if (demo.contentDocument?.readyState === 'complete') onDemoReady();

  measure();
  computePose(true);

  // Coalesce high-frequency scroll events into one rAF per frame; skip hero 3D math when scrolled past #top
  let scrollRaf = 0;
  function handleScroll() {
    scrollRaf = 0;
    if (window.scrollY > turnBottom + innerHeight) {
      syncNav();
    } else {
      computePose(false);
    }
  }
  addEventListener('scroll', () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(handleScroll);
  }, { passive: true });

  desktop.addEventListener('change', () => {
    buildEdges();
    buildTbSide();
    measure();
    computePose(true);
  });

  addEventListener('resize', () => {
    measure();
    computePose(true);
  });

  if ('ResizeObserver' in window) {
    let roTimer = 0;
    new ResizeObserver(() => {
      clearTimeout(roTimer);
      roTimer = setTimeout(() => {
        measure();
        syncNav();
      }, 120);
    }).observe(document.body);
  }

  document.fonts?.ready.then(() => {
    measure();
    computePose(true);
  });
})();
